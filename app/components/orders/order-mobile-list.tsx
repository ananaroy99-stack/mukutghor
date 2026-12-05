"use client";

import { Order } from "@/types/order";
import { MapPin, Package, Pencil, Trash2, Truck } from "lucide-react";
import OrderStatusBadge from "./order-status-badge";

type Props = {
  orders: Order[];
  selected: number[];
  onSelect: (id: number) => void;
  onEdit: (order: Order) => void;
  onDelete: (id: number) => void;
  deleting: number | null;
};

export default function OrderMobileList({
  orders,
  selected,
  onSelect,
  onEdit,
  onDelete,
  deleting,
}: Props) {
  return (
    <div className="space-y-2 lg:hidden">
      {orders.map((order) => (
        <div
          key={order.id}
          className="rounded-lg border border-gray-200 bg-white p-3"
        >
          <div className="flex items-start gap-2">
            {order.status !== "SHIPPED" && (
              <input
                type="checkbox"
                checked={selected.includes(order.id)}
                onChange={() => onSelect(order.id)}
                className="mt-1 h-3.5 w-3.5 shrink-0 cursor-pointer accent-blue-600"
              />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-gray-400">#{order.id}</span>
                <h3 className="truncate text-sm font-semibold text-gray-800">
                  {order.name}
                </h3>
              </div>

              <p className="mt-0.5 text-xs text-gray-500">{order.phone}</p>
            </div>
          </div>
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-gray-400">#{order.id}</span>
                <h3 className="truncate text-sm font-semibold text-gray-800">
                  {order.name}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-gray-500">{order.phone}</p>
            </div>

            <OrderStatusBadge status={order.status} />
          </div>

          {/* Product */}
          <div className="mt-2.5 flex items-center gap-2 border-t border-gray-100 pt-2.5">
            <Package size={15} className="shrink-0 text-gray-400" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-gray-700">
                {order.product}
              </p>
              <p className="text-[11px] text-gray-400">Qty: {order.quantity}</p>
            </div>

            <p className="whitespace-nowrap text-sm font-semibold text-gray-800">
              ৳{Number(order.price).toLocaleString("en-BD")}
            </p>
          </div>

          {/* Address */}
          <div className="mt-2 flex items-start gap-1.5 text-xs text-gray-500">
            <MapPin size={13} className="mt-0.5 shrink-0 text-gray-400" />
            <p className="line-clamp-2">{order.address}</p>
          </div>

          {/* Courier */}
          {order.courier && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500">
              <Truck size={13} className="shrink-0 text-gray-400" />
              <span>{order.courier}</span>
              {order.trackingCode && (
                <span className="truncate text-gray-400">
                  · {order.trackingCode}
                </span>
              )}
            </div>
          )}

          {/* Note */}
          {order.note && (
            <p className="mt-2 rounded bg-gray-50 px-2 py-1 text-[11px] text-gray-500">
              {order.note}
            </p>
          )}

          {/* Footer */}
          <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2">
            <span className="text-[11px] text-gray-400">
              {new Date(order.createdAt).toLocaleDateString("en-BD")}
            </span>

            {order.status !== "SHIPPED" && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(order)}
                  className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-blue-600 transition hover:bg-blue-50"
                >
                  <Pencil size={13} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(order.id)}
                  disabled={deleting === order.id}
                  className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-red-500 transition hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 size={13} />
                  {deleting === order.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            )}
          </div>
        </div>
      ))}

      {orders.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center">
          <Package size={22} className="mx-auto mb-1.5 text-gray-300" />
          <p className="text-xs font-medium text-gray-600">No orders found</p>
          <p className="mt-1 text-[11px] text-gray-400">
            Try changing your filters.
          </p>
        </div>
      )}
    </div>
  );
}
