export type OrderStatus = "PENDING" | "READY" | "SHIPPED";

export type CourierType = "STEADFAST" | "PATHAO";

export type Order = {
  id: number;
  name: string;
  phone: string;
  address: string;
  product: string;
  quantity: number;
  price: number;
  note: string | null;
  status: OrderStatus;
  trackingCode: string | null;
  courier: string | null;
  createdAt: string;
};

export type OrderFormData = {
  name: string;
  phone: string;
  address: string;
  product: string;
  quantity: string;
  price: string;
  note: string;
};

export const emptyOrderForm: OrderFormData = {
  name: "",
  phone: "",
  address: "",
  product: "",
  quantity: "1",
  price: "",
  note: "",
};
