"use client";

import { RotateCcw, Search } from "lucide-react";

type Props = {
  phone: string;
  from: string;
  to: string;
  status: string;
  sort: string;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
};

const fieldClass =
  "min-w-0 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

export default function OrderFilters({
  phone,
  from,
  to,
  status,
  sort,
  onChange,
  onReset,
}: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {/* Phone Search */}
        <div className="relative col-span-2 sm:col-span-3 lg:col-span-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => onChange("phone", e.target.value)}
            placeholder="Search phone..."
            className={`${fieldClass} pl-9`}
          />
        </div>

        {/* From Date */}
        <div>
          <input
            type="date"
            value={from}
            onChange={(e) => onChange("from", e.target.value)}
            aria-label="From date"
            className={fieldClass}
          />
        </div>

        {/* To Date */}
        <div>
          <input
            type="date"
            value={to}
            onChange={(e) => onChange("to", e.target.value)}
            aria-label="To date"
            className={fieldClass}
          />
        </div>

        {/* Status */}
        <div>
          <select
            value={status}
            onChange={(e) => onChange("status", e.target.value)}
            aria-label="Filter by status"
            className={fieldClass}
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="READY">Ready</option>
            <option value="SHIPPED">Shipped</option>
          </select>
        </div>

        {/* Sort */}
        <div>
          <select
            value={sort}
            onChange={(e) => onChange("sort", e.target.value)}
            aria-label="Sort orders"
            className={fieldClass}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        {/* Reset */}
        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
    </div>
  );
}
