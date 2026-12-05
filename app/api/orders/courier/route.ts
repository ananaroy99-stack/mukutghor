import { createPathaoOrder, pathaoConfigured } from "@/lib/patho";
import prisma from "@/lib/prisma";
import { createSteadfastOrder, steadfastConfigured } from "@/lib/streadfast";
import { NextRequest, NextResponse } from "next/server";

type Courier = "STEADFAST" | "PATHAO";

// POST /api/orders/courier  { ids: number[], courier: "STEADFAST" | "PATHAO" }
// Shudhu READY ar courier e ekhono jay nai emon order gulo pathabe.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const ids: unknown = body.ids;
  const courier: Courier = body.courier === "PATHAO" ? "PATHAO" : "STEADFAST";

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "No orders selected" }, { status: 400 });
  }

  if (courier === "STEADFAST" && !steadfastConfigured()) {
    return NextResponse.json(
      { error: "STEADFAST_API_KEY / STEADFAST_SECRET_KEY .env e set kora nai" },
      { status: 500 },
    );
  }
  if (courier === "PATHAO" && !pathaoConfigured()) {
    return NextResponse.json(
      {
        error:
          "Pathao er .env value gulo (CLIENT_ID, CLIENT_SECRET, USERNAME, PASSWORD, STORE_ID) set kora nai",
      },
      { status: 500 },
    );
  }

  const orders = await prisma.order.findMany({
    where: { id: { in: ids.map(Number) } },
  });

  const eligible = orders.filter(
    (o) => o.status === "READY" && !o.consignmentId,
  );
  const skipped = orders.length - eligible.length;

  let sent = 0;
  const errors: { id: number; error: string }[] = [];

  // 5 ta kore ek sathe pathai, rate limit er jonno
  for (let i = 0; i < eligible.length; i += 5) {
    const chunk = eligible.slice(i, i + 5);

    await Promise.all(
      chunk.map(async (o) => {
        try {
          const invoice = `ORD-${o.id}`;
          const cod = o.price * o.quantity;

          const { consignmentId, trackingCode } =
            courier === "PATHAO"
              ? await createPathaoOrder({
                  invoice,
                  name: o.name,
                  phone: o.phone,
                  address: o.address,
                  product: o.product,
                  quantity: o.quantity,
                  cod,
                  note: o.note,
                })
              : await createSteadfastOrder({
                  invoice,
                  name: o.name,
                  phone: o.phone,
                  address: o.address,
                  cod: Math.round(cod),
                  note: o.note,
                });

          await prisma.order.update({
            where: { id: o.id },
            data: {
              courier,
              consignmentId,
              trackingCode,
              status: "SHIPPED",
              shippedAt: new Date(),
            },
          });
          sent++;
        } catch (e) {
          errors.push({
            id: o.id,
            error: e instanceof Error ? e.message : "Unknown error",
          });
          console.log(e);
        }
      }),
    );
  }

  return NextResponse.json({ sent, failed: errors.length, skipped, errors });
}
