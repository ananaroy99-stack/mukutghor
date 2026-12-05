"use client";

import { Order } from "@/types/order";
import { Pencil, Trash2 } from "lucide-react";
import OrderStatusBadge from "./order-status-badge";

type Props = {
  orders: Order[];
  selected: number[];
  onSelect: (id: number) => void;
  onSelectAll: () => void;
  onEdit: (order: Order) => void;
  onDelete: (id: number) => void;
  deleting: number | null;
};

export default function OrderTable({
  orders,
  selected,
  onSelect,
  onSelectAll,
  onEdit,
  onDelete,
  deleting,
}: Props) {
  const selectableOrders = orders.filter((order) => order.status !== "SHIPPED");

  const allSelected =
    selectableOrders.length > 0 &&
    selectableOrders.every((order) => selected.includes(order.id));

  const cellClass = "px-3 py-2.5";

  return (
    <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white lg:block">
      <table className="w-full text-left text-xs">
        <thead className="border-b bg-gray-50 text-[11px] font-medium text-gray-500">
          <tr>
            <th className={cellClass}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onSelectAll}
                className="h-3.5 w-3.5 cursor-pointer accent-blue-600"
              />
            </th>
            <th className={cellClass}>Order</th>
            <th className={cellClass}>Customer</th>
            <th className={cellClass}>Product</th>
            <th className={cellClass}>Qty</th>
            <th className={cellClass}>Total</th>
            <th className={cellClass}>Status</th>
            <th className={cellClass}>Courier</th>
            <th className={cellClass}>Date</th>
            <th className={`${cellClass} text-right`}>Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => (
            <tr
              key={order.id}
              className="transition-colors hover:bg-gray-50/70"
            >
              <td className={cellClass}>
                {order.status !== "SHIPPED" && (
                  <input
                    type="checkbox"
                    checked={selected.includes(order.id)}
                    onChange={() => onSelect(order.id)}
                    className="h-3.5 w-3.5 cursor-pointer accent-blue-600"
                  />
                )}
              </td>

              <td className={`${cellClass} font-medium text-gray-700`}>
                #{order.id}
              </td>

              <td className={`${cellClass} min-w-36`}>
                <p className="font-medium text-gray-800">{order.name}</p>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  {order.phone}
                </p>
                <p className="max-w-40 truncate text-[11px] text-gray-400">
                  {order.address}
                </p>
              </td>

              <td className={`${cellClass} min-w-28`}>
                <p className="font-medium text-gray-700">{order.product}</p>
                {order.note && (
                  <p className="mt-0.5 max-w-32 truncate text-[11px] text-gray-400">
                    {order.note}
                  </p>
                )}
              </td>

              <td className={`${cellClass} text-gray-600`}>{order.quantity}</td>

              <td
                className={`${cellClass} whitespace-nowrap font-semibold text-gray-800`}
              >
                ৳{Number(order.price).toLocaleString("en-BD")}
              </td>

              <td className={cellClass}>
                <OrderStatusBadge status={order.status} />
              </td>

              <td className={`${cellClass} min-w-24 text-gray-600`}>
                {order.courier || "—"}
                {order.trackingCode && (
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    {order.trackingCode}
                  </p>
                )}
              </td>

              <td className={`${cellClass} whitespace-nowrap text-gray-500`}>
                {new Date(order.createdAt).toLocaleDateString("en-BD")}
              </td>

              <td className={cellClass}>
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => onEdit(order)}
                    disabled={order.status === "SHIPPED"}
                    title="Edit order"
                    className="rounded-md p-1.5 text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    onClick={() => onDelete(order.id)}
                    disabled={
                      order.status === "SHIPPED" || deleting === order.id
                    }
                    title="Delete order"
                    className="rounded-md p-1.5 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {orders.length === 0 && (
            <tr>
              <td colSpan={10} className="py-10 text-center text-gray-400">
                No orders found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
