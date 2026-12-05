export type CourierType = "STEADFAST" | "PATHAO";

export type OrderStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "READY"
  | "SHIPPED"
  | "DELIVERED";

export type OrderImage = {
  url: string;
  publicId: string;
};

export type Order = {
  id: number;
  name: string;
  phone: string;
  address: string;
  product: string;
  images: OrderImage[];
  date: string;
  price: number | string;
  note: string | null;
  quantity: string | null;
  status: OrderStatus;

  courier: string | null;
  consignmentId: string | null;
  trackingCode: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;

  createdAt: string;
  updatedAt: string;
};

export type OrderFormData = {
  name: string;
  phone: string;
  address: string;
  product: string;
  images: OrderImage[];
  date: string;
  price: string;
  note: string;
};

export const emptyOrderForm: OrderFormData = {
  name: "",
  phone: "",
  address: "",
  product: "",
  images: [],
  date: new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  }),
  price: "",
  note: "",
};
