import { OrderStatus } from "@/types/order";

const statusConfig: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-700",
    },
    READY: {
      label: "Ready",
      className: "bg-blue-100 text-blue-700",
    },
    SHIPPED: {
      label: "Send Courier",
      className: "bg-green-100 text-green-700",
    },
  };

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}
