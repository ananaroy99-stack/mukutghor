"use client";

import { Order, OrderFormData, emptyOrderForm } from "@/types/order";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  order?: Order | null;
  onClose: () => void;
  onSubmit: (data: OrderFormData, id?: number) => Promise<void>;
};

const inputClass =
  "w-full min-w-0 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

const labelClass = "mb-1 block text-xs font-medium text-gray-600";

const getInitialForm = (order?: Order | null): OrderFormData => {
  if (!order) return { ...emptyOrderForm };

  return {
    name: order.name ?? "",
    phone: order.phone ?? "",
    address: order.address ?? "",
    product: order.product ?? "",
    quantity: String(order.quantity ?? 1),
    price: String(order.price ?? ""),
    note: order.note ?? "",
  };
};

export default function OrderForm({ open, order, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<OrderFormData>(() => getInitialForm(order));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Update form whenever the selected order changes.
  useEffect(() => {
    if (open) {
      setForm(getInitialForm(order));
      setError("");
    }
  }, [order, open]);

  if (!open) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    const name = form.name.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const product = form.product.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (!name || !phone || !address || !product || !form.price.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Quantity must be at least 1.");
      return;
    }

    const formData: OrderFormData = {
      ...form,
      name,
      phone,
      address,
      product,
      quantity: String(quantity),
      price: String(price),
      note: form.note.trim(),
    };

    try {
      setSaving(true);

      await onSubmit(formData, order?.id);

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-800">
              {order ? "Edit Order" : "New Order"}
            </h2>

            <p className="mt-0.5 text-xs text-gray-400">
              {order ? `Order #${order.id}` : "Add customer order details"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-40"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 p-4">
          {/* Customer Information */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Customer Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Customer name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="01XXXXXXXXX"
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className={labelClass}>Address *</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={2}
              placeholder="Customer address"
              className={inputClass}
              required
            />
          </div>

          {/* Product */}
          <div>
            <label className={labelClass}>Product *</label>
            <input
              name="product"
              value={form.product}
              onChange={handleChange}
              placeholder="Product name"
              className={inputClass}
              required
            />
          </div>

          {/* Quantity & Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Quantity *</label>
              <input
                type="number"
                min="1"
                step="1"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Total Price (৳) *</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Total amount"
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label className={labelClass}>Note</label>
            <textarea
              name="note"
              value={form.note}
              onChange={handleChange}
              rows={2}
              placeholder="Optional note..."
              className={inputClass}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}

              {order ? "Update Order" : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
