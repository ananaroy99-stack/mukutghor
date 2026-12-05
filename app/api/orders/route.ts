import { Prisma } from "@/generated/prisma/client";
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
  try {
    const body = await req.json();

    const {
      name,
      phone,
      address,
      product,
      images = [],
      date,
      price,
      note,
    } = body;

    // Required field validation
    if (
      !name?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !product?.trim() ||
      !date ||
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return NextResponse.json(
        { message: "Please fill in all required fields." },
        { status: 400 },
      );
    }

    // Price validation
    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json({ message: "Invalid price." }, { status: 400 });
    }

    // Date validation
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { message: "Invalid order date." },
        { status: 400 },
      );
    }

    const orderDate = new Date(`${date}T00:00:00.000+06:00`);

    if (Number.isNaN(orderDate.getTime())) {
      return NextResponse.json(
        { message: "Invalid order date." },
        { status: 400 },
      );
    }

    // Image validation
    if (
      !Array.isArray(images) ||
      images.some(
        (image) =>
          typeof image?.url !== "string" || typeof image?.publicId !== "string",
      )
    ) {
      return NextResponse.json({ message: "Invalid images." }, { status: 400 });
    }

    const order = await prisma.order.create({
      data: {
        name: String(name).trim(),
        phone: String(phone).trim(),
        address: String(address).trim(),
        product: String(product).trim(),
        images,
        date: orderDate,
        price: new Prisma.Decimal(String(price)),
        note: note?.trim() || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order created successfully.",
        data: order,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      { message: "Failed to create order." },
      { status: 500 },
    );
  }
}
