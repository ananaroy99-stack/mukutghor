"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { CourierType, Order, OrderFormData, OrderStatus } from "@/types/order";
import OrderBulkActions from "./components/orders/order-bulk-actions";
import OrderFilters from "./components/orders/order-filters";
import OrderForm from "./components/orders/order-form";
import OrderMobileList from "./components/orders/order-mobile-list";
import OrderTable from "./components/orders/order-table";

type Filters = {
  phone: string;
  from: string;
  to: string;
  status: string;
  sort: string;
};

const initialFilters: Filters = {
  phone: "",
  from: "",
  to: "",
  status: "",
  sort: "desc",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filters, setFilters] = useState<Filters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  const [selected, setSelected] = useState<number[]>([]);
  const [courier, setCourier] = useState<CourierType>("STEADFAST");

  const [acting, setActing] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });

    const response = await fetch(`/api/orders?${params.toString()}`);

    if (!response.ok) {
      throw new Error("Failed to load orders");
    }

    return (await response.json()) as Order[];
  }, [filters]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchOrders();
      setOrders(data);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Failed to load orders",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  useEffect(() => {
    let ignore = false;

    const run = async () => {
      try {
        const data = await fetchOrders();

        if (!ignore) {
          setOrders(data);
          setLoading(false);
        }
      } catch {
        if (!ignore) {
          setNotice("Failed to load orders");
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      ignore = true;
    };
  }, [fetchOrders]);

  // Create / Update order

  // Create / Update order
  const saveOrder = async (data: OrderFormData, id?: number) => {
    const payload = {
      name: data.name.trim(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      product: data.product.trim(),
      images: data.images,
      date: data.date,
      price: Number(data.price),
      note: data.note.trim() || null,
    };

    const response = await fetch(id ? `/api/orders/${id}` : "/api/orders", {
      method: id ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || result.error || "Unable to save order");
    }

    setNotice(id ? "Order updated successfully" : "Order created successfully");

    setEditingOrder(null);

    await load();
  };

  // Edit order
  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingOrder(null);
  };

  // Delete order
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order?",
    );

    if (!confirmed) return;

    try {
      setDeleting(id);

      const response = await fetch(`/api/orders/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete order");
      }

      setSelected((prev) => prev.filter((item) => item !== id));
      setNotice("Order deleted successfully");
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  // Filter changes
  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Selection
  const handleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    const selectable = orders
      .filter((order) => order.status !== "SHIPPED")
      .map((order) => order.id);

    const allSelected =
      selectable.length > 0 && selectable.every((id) => selected.includes(id));

    setSelected((prev) =>
      allSelected
        ? prev.filter((id) => !selectable.includes(id))
        : Array.from(new Set([...prev, ...selectable])),
    );
  };

  // Bulk status update
  const handleBulkStatus = async (status: OrderStatus) => {
    try {
      setActing(true);

      const response = await fetch("/api/orders/status", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: selected,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Status update failed");
      }

      setSelected([]);
      setNotice("Order status updated");
      await load();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Status update failed",
      );
    } finally {
      setActing(false);
    }
  };

  // Send orders to courier
  const handleSendCourier = async () => {
    if (!selected.length) return;

    const readyOrders = orders.filter(
      (order) => selected.includes(order.id) && order.status === "READY",
    );

    if (!readyOrders.length) {
      setNotice("Only READY orders can be sent to courier");
      return;
    }

    try {
      setActing(true);

      const response = await fetch("/api/orders/courier", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: readyOrders.map((order) => order.id),
          courier,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Courier request failed");
      }

      setSelected([]);
      setNotice(
        `Courier result: ${result.sent ?? 0} sent, ${
          result.failed ?? 0
        } failed`,
      );

      await load();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Courier request failed",
      );
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your customer orders
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => {
              setEditingOrder(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            New Order
          </button>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          {notice}
          <button onClick={() => setNotice("")} className="ml-3 font-bold">
            ×
          </button>
        </div>
      )}

      {/* Filters */}
      <OrderFilters
        phone={filters.phone}
        from={filters.from}
        to={filters.to}
        status={filters.status}
        sort={filters.sort}
        onChange={handleFilterChange}
        onReset={resetFilters}
      />

      {/* Order count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total orders: <strong>{orders.length}</strong>
        </p>
      </div>

      {/* Loading */}
      {loading && orders.length === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
          Loading orders...
        </div>
      ) : (
        <>
          {/* Desktop */}
          <OrderTable
            orders={orders}
            selected={selected}
            onSelect={handleSelect}
            onSelectAll={handleSelectAll}
            onEdit={handleEdit}
            onDelete={handleDelete}
            deleting={deleting}
          />

          {/* Mobile */}
          <OrderMobileList
            orders={orders}
            selected={selected}
            onSelect={handleSelect}
            onEdit={handleEdit}
            onDelete={handleDelete}
            deleting={deleting}
          />
        </>
      )}

      {/* Bulk actions */}
      <OrderBulkActions
        selectedCount={selected.length}
        courier={courier}
        acting={acting}
        onCourierChange={setCourier}
        onStatusChange={handleBulkStatus}
        onSendCourier={handleSendCourier}
        onClear={() => setSelected([])}
      />

      {/* Create / Edit modal */}
      <OrderForm
        open={showForm}
        order={editingOrder}
        onClose={closeForm}
        onSubmit={saveOrder}
      />
    </div>
  );
}
