import { OrderStatus } from "@/generated/prisma/enums";
import prisma from "@/lib/prisma";

import { NextRequest, NextResponse } from "next/server";

// GET /api/orders?phone=&from=&to=&status=READY&sort=asc
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone")?.trim();
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const status = searchParams.get("status");
  const sort = searchParams.get("sort") === "desc" ? "desc" : "asc"; // default: purano order age

  const createdAt: { gte?: Date; lte?: Date } = {};
  if (from) createdAt.gte = new Date(`${from}T00:00:00.000`);
  if (to) createdAt.lte = new Date(`${to}T23:59:59.999`);

  const orders = await prisma.order.findMany({
    where: {
      ...(phone ? { phone: { contains: phone } } : {}),
      ...(from || to ? { createdAt } : {}),
      ...(status && status in OrderStatus
        ? { status: status as OrderStatus }
        : {}),
    },
    orderBy: { createdAt: sort },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, address, product, quantity, price, note } = body;

  if (!name || !phone || !address || !product || !price) {
    return NextResponse.json(
      { error: "Required field missing" },
      { status: 400 },
    );
  }
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(String(phone).trim())) {
    return NextResponse.json(
      { error: "Invalid phone number" },
      { status: 400 },
    );
  }

  const order = await prisma.order.create({
    data: {
      name: String(name).trim(),
      phone: String(phone).trim(),
      address: String(address).trim(),
      product: String(product).trim(),
      quantity: Math.max(1, Number(quantity) || 1),
      price: Number(price),
      note: note ? String(note).trim() : null,
    },
  });

  return NextResponse.json(order, { status: 201 });
}
