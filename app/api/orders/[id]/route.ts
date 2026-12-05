import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

type Context = {
  params: Promise<{ id: string }>;
};

const phoneRegex = /^(\+?88)?01[3-9]\d{8}$/;

// PATCH /api/orders/[id] - Update order
export async function PATCH(req: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existing.status === "SHIPPED") {
      return NextResponse.json(
        { error: "Shipped orders cannot be edited" },
        { status: 400 },
      );
    }

    const body = await req.json();

    const { name, phone, address, product, quantity, price, note } = body;

    if (
      !name?.toString().trim() ||
      !phone?.toString().trim() ||
      !address?.toString().trim() ||
      !product?.toString().trim()
    ) {
      return NextResponse.json(
        { error: "Name, phone, address and product are required" },
        { status: 400 },
      );
    }

    const cleanPhone = String(phone).trim();

    if (!phoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Invalid phone number" },
        { status: 400 },
      );
    }

    const parsedQuantity = Number(quantity);
    const parsedPrice = Number(price);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      return NextResponse.json(
        { error: "Invalid quantity or price" },
        { status: 400 },
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        name: String(name).trim(),
        phone: cleanPhone,
        address: String(address).trim(),
        product: String(product).trim(),
        quantity: parsedQuantity,
        price: parsedPrice,
        note: note ? String(note).trim() : null,
      },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Update order error:", error);

    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 },
    );
  }
}

// DELETE /api/orders/[id] - Delete order
export async function DELETE(req: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existing.status === "SHIPPED") {
      return NextResponse.json(
        { error: "Shipped orders cannot be deleted" },
        { status: 400 },
      );
    }

    await prisma.order.delete({
      where: { id: orderId },
    });

    return NextResponse.json({
      success: true,
      message: "Order deleted successfully",
      id: orderId,
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return NextResponse.json(
      { error: "Failed to delete order" },
      { status: 500 },
    );
  }
}
