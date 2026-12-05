import { OrderStatus } from "@/types/order";

const statusConfig: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-700",
    },
    IN_PROGRESS: {
      label: "In Progress",
      className: "bg-purple-100 text-purple-700",
    },
    READY: {
      label: "Ready",
      className: "bg-blue-100 text-blue-700",
    },
    SHIPPED: {
      label: "Shipped",
      className: "bg-green-100 text-green-700",
    },
    DELIVERED: {
      label: "Delivered",
      className: "bg-emerald-100 text-emerald-700",
    },
  };

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}
