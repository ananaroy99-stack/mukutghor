/* eslint-disable @next/next/no-img-element */
"use client";

import { Order } from "@/types/order";
import {
  MapPin,
  Package,
  Pencil,
  RotateCcw,
  Trash2,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useState } from "react";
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
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const openImage = (url: string) => {
    setPreviewImage(url);
    setZoom(1);
  };

  const closeImage = () => {
    setPreviewImage(null);
    setZoom(1);
  };

  return (
    <>
      <div className="space-y-2 lg:hidden">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-lg border border-gray-200 bg-white p-3"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2">
                {order.status !== "SHIPPED" && (
                  <input
                    type="checkbox"
                    checked={selected.includes(order.id)}
                    onChange={() => onSelect(order.id)}
                    className="mt-1 h-3.5 w-3.5 shrink-0 cursor-pointer accent-blue-600"
                  />
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-gray-400">
                      #{order.id}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-gray-800">
                      {order.name}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">{order.phone}</p>
                </div>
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
              </div>

              <p className="whitespace-nowrap text-sm font-semibold text-gray-800">
                ৳{Number(order.price).toLocaleString("en-BD")}
              </p>
            </div>

            {/* Product Images */}
            {Array.isArray(order.images) && order.images.length > 0 && (
              <div className="mt-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-gray-500">
                  Product Images ({order.images.length})
                </p>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {order.images.map((image, index) => (
                    <button
                      key={image.publicId || index}
                      type="button"
                      onClick={() => openImage(image.url)}
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50"
                      aria-label={`View product image ${index + 1}`}
                    >
                      <img
                        src={image.url}
                        alt={`${order.product} ${index + 1}`}
                        className="h-full w-full object-cover transition hover:scale-110"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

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

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 p-3"
          onClick={closeImage}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Toolbar */}
            <div className="mb-3 flex w-full items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.min(prev + 0.25, 3))}
                disabled={zoom >= 3}
                className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20 disabled:opacity-40"
                aria-label="Zoom in"
              >
                <ZoomIn size={20} />
              </button>

              <button
                type="button"
                onClick={() => setZoom((prev) => Math.max(prev - 0.25, 0.5))}
                disabled={zoom <= 0.5}
                className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20 disabled:opacity-40"
                aria-label="Zoom out"
              >
                <ZoomOut size={20} />
              </button>

              <button
                type="button"
                onClick={() => setZoom(1)}
                className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Reset zoom"
              >
                <RotateCcw size={19} />
              </button>

              <button
                type="button"
                onClick={closeImage}
                className="rounded-lg bg-red-500/80 p-2 text-white hover:bg-red-600"
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
            </div>

            {/* Image */}
            <div className="max-h-[80vh] w-full overflow-auto rounded-lg text-center">
              <img
                src={previewImage}
                alt="Product preview"
                style={{ transform: `scale(${zoom})` }}
                className="mx-auto max-h-[80vh] max-w-full origin-center object-contain transition-transform duration-200"
              />
            </div>

            <p className="mt-3 text-xs text-white/60">
              Zoom: {Math.round(zoom * 100)}%
            </p>
          </div>
        </div>
      )}
    </>
  );
}
