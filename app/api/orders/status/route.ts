import { OrderStatus } from "@/generated/prisma/enums";
import prisma from "@/lib/prisma";

import { NextRequest, NextResponse } from "next/server";

// PATCH /api/orders/status  { ids: number[], status: "READY" }
export async function PATCH(req: NextRequest) {
  const { ids, status } = await req.json();

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "No orders selected" }, { status: 400 });
  }
  if (!status || !(status in OrderStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const result = await prisma.order.updateMany({
    where: { id: { in: ids.map(Number) } },
    data: {
      status,
      ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
    },
  });

  return NextResponse.json({ updated: result.count });
}
