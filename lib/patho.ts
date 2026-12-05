import { normalizePhone } from "./streadfast";

const BASE = (
  process.env.PATHAO_BASE_URL ?? "https://api-hermes.pathao.com"
).replace(/\/+$/, "");

export function pathaoConfigured() {
  return Boolean(
    process.env.PATHAO_CLIENT_ID &&
    process.env.PATHAO_CLIENT_SECRET &&
    process.env.PATHAO_USERNAME &&
    process.env.PATHAO_PASSWORD &&
    process.env.PATHAO_STORE_ID,
  );
}

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  message?: string;
  errors?: unknown;
};

let cachedToken: {
  token: string;
  expiresAt: number;
} | null = null;

async function getToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const res = await fetch(`${BASE}/aladdin/api/v1/issue-token`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.PATHAO_CLIENT_ID,
      client_secret: process.env.PATHAO_CLIENT_SECRET,
      grant_type: "password",
      username: process.env.PATHAO_USERNAME,
      password: process.env.PATHAO_PASSWORD,
    }),
    cache: "no-store",
  });

  const json: TokenResponse = await res.json().catch(() => ({}));

  if (!res.ok || !json.access_token) {
    throw new Error(
      json.message || `Pathao authentication failed (HTTP ${res.status})`,
    );
  }

  const expiresIn = Number(json.expires_in) || 3600;

  cachedToken = {
    token: json.access_token,
    expiresAt: Date.now() + Math.max(expiresIn - 60, 60) * 1000,
  };

  return cachedToken.token;
}

export type PathaoInput = {
  invoice: string;
  name: string;
  phone: string;
  address: string;
  product: string;
  quantity: number;
  cod: number;
  note?: string | null;
};

type PathaoOrderResponse = {
  message?: string;
  errors?: unknown;
  data?: {
    consignment_id?: string | number;
    merchant_order_id?: string;
    order_status?: string;
    delivery_fee?: number;
  };
};

function getErrorMessage(json: PathaoOrderResponse, status: number) {
  if (json.errors) {
    return typeof json.errors === "string"
      ? json.errors
      : JSON.stringify(json.errors);
  }

  return json.message || `Pathao order failed (HTTP ${status})`;
}

export async function createPathaoOrder(input: PathaoInput) {
  // Validate required fields
  if (!input.name?.trim()) {
    throw new Error("Customer name is required");
  }

  if (!input.phone?.trim()) {
    throw new Error("Customer phone is required");
  }

  const address = input.address?.trim();

  if (!address || address.length < 10) {
    throw new Error("Pathao address must be at least 10 characters");
  }

  if (address.length > 220) {
    throw new Error("Pathao address is too long");
  }

  const quantity = Math.floor(Number(input.quantity));

  if (!Number.isFinite(quantity) || quantity < 1) {
    throw new Error("Invalid product quantity");
  }

  const cod = Number(input.cod);

  if (!Number.isFinite(cod) || cod < 0) {
    throw new Error("Invalid COD amount");
  }

  const storeId = Number(process.env.PATHAO_STORE_ID);

  if (!Number.isInteger(storeId) || storeId <= 0) {
    throw new Error("Invalid PATHAO_STORE_ID");
  }

  const weight = Number(process.env.PATHAO_DEFAULT_WEIGHT) || 0.5;

  if (weight < 0.5 || weight > 10) {
    throw new Error("Pathao parcel weight must be between 0.5 and 10 KG");
  }

  const phone = normalizePhone(input.phone);

  const payload = {
    store_id: storeId,
    merchant_order_id: input.invoice,
    recipient_name: input.name.trim(),
    recipient_phone: phone,
    recipient_address: address,

    delivery_type: 48,
    item_type: 2,

    item_quantity: quantity,
    item_weight: weight,

    item_description: input.product?.trim() || "Product order",

    ...(input.note?.trim() ? { special_instruction: input.note.trim() } : {}),

    // Price is already the complete order total.
    // Do NOT multiply by quantity.
    amount_to_collect: Math.round(cod),
  };

  async function sendOrder(token: string) {
    return fetch(`${BASE}/aladdin/api/v1/orders`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  }

  let token = await getToken();
  let res = await sendOrder(token);

  // If access token expired, get a fresh token and retry once.
  if (res.status === 401) {
    cachedToken = null;
    token = await getToken(true);
    res = await sendOrder(token);
  }

  const json: PathaoOrderResponse = await res.json().catch(() => ({}));

  const consignmentId = json.data?.consignment_id;

  if (!res.ok || !consignmentId) {
    throw new Error(getErrorMessage(json, res.status));
  }

  const id = String(consignmentId);

  return {
    consignmentId: id,
    trackingCode: id,
    orderStatus: json.data?.order_status ?? "Pending",
    deliveryFee: json.data?.delivery_fee ?? null,
  };
}
