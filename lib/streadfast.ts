const BASE = process.env.COURIER_BASE_URL ?? "https://portal.packzy.com/api/v1";

export function steadfastConfigured() {
  return Boolean(
    process.env.STEADFAST_API_KEY && process.env.STEADFAST_SECRET_KEY,
  );
}

// 8801712345678 / +8801712345678 -> 01712345678
export function normalizePhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("88") && d.length === 13 ? d.slice(2) : d;
}

export type CourierInput = {
  invoice: string;
  name: string;
  phone: string;
  address: string;
  cod: number; // customer theke koto taka nibe
  note?: string | null;
};

export async function createSteadfastOrder(input: CourierInput) {
  const res = await fetch(`${BASE}/create_order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": process.env.STEADFAST_API_KEY!,
      "Secret-Key": process.env.STEADFAST_SECRET_KEY!,
    },
    body: JSON.stringify({
      invoice: input.invoice,
      recipient_name: input.name,
      recipient_phone: normalizePhone(input.phone),
      recipient_address: input.address,
      cod_amount: input.cod,
      note: input.note ?? undefined,
    }),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || !json || json.status !== 200 || !json.consignment) {
    const detail = json?.errors ? JSON.stringify(json.errors) : json?.message;
    throw new Error(detail || `Steadfast error (HTTP ${res.status})`);
  }

  return {
    consignmentId: String(json.consignment.consignment_id),
    trackingCode: String(json.consignment.tracking_code),
  };
}
