"use client";

import { CourierType, OrderStatus } from "@/types/order";
import { Loader2, Send } from "lucide-react";

type Props = {
  selectedCount: number;
  courier: CourierType;
  acting: boolean;
  onCourierChange: (value: CourierType) => void;
  onStatusChange: (status: OrderStatus) => void;
  onSendCourier: () => void;
  onClear: () => void;
};

export default function OrderBulkActions({
  selectedCount,
  courier,
  acting,
  onCourierChange,
  onStatusChange,
  onSendCourier,
  onClear,
}: Props) {
  if (!selectedCount) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-24px)] max-w-3xl -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl border bg-white p-3 shadow-xl">
      <span className="mr-auto text-sm font-semibold">
        {selectedCount} selected
      </span>

      <button
        onClick={() => onStatusChange("READY")}
        disabled={acting}
        className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700"
      >
        Mark Ready
      </button>

      <select
        value={courier}
        onChange={(e) => onCourierChange(e.target.value as CourierType)}
        className="rounded-lg border px-3 py-2 text-sm"
      >
        <option value="STEADFAST">Steadfast</option>
        <option value="PATHAO">Pathao</option>
      </select>

      <button
        onClick={onSendCourier}
        disabled={acting}
        className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {acting ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <Send size={15} />
        )}
        Send Courier
      </button>

      <button
        onClick={onClear}
        disabled={acting}
        className="rounded-lg px-2 py-2 text-sm text-gray-500"
      >
        Clear
      </button>
    </div>
  );
}
