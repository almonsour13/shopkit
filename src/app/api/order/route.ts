import { createOrderSchema } from "@/features/admin/orders/schema";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Invalid order data.",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const order = await prisma.$transaction(async (transaction) => {
            const products = await transaction.product.findMany({
                where: {
                    id: { in: parsed.data.items.map((item) => item.id) },
                    status: "ACTIVE",
                    deletedAt: null,
                },
                select: { id: true, sku: true, name: true, price: true, stocks: true },
            });
            const byId = new Map(products.map((product) => [product.id, product]));
            if (byId.size !== parsed.data.items.length) return null;

            const snapshots = parsed.data.items.map((item) => {
                const product = byId.get(item.id);
                if (!product || product.stocks < item.quantity) return null;
                const unitPriceCents = Math.round(Number(product.price) * 100);
                const lineTotalCents = unitPriceCents * item.quantity;
                return {
                    productId: product.id,
                    productName: product.name,
                    productSku: product.sku,
                    unitPrice: (unitPriceCents / 100).toFixed(2),
                    quantity: item.quantity,
                    lineTotal: (lineTotalCents / 100).toFixed(2),
                    lineTotalCents,
                };
            });
            if (snapshots.some((item) => item === null)) return null;
            const validSnapshots = snapshots.filter(
                (item): item is NonNullable<typeof item> => item !== null,
            );

            const totalCents = validSnapshots.reduce(
                (total, item) => total + item.lineTotalCents,
                0,
            );
            return transaction.order.create({
                data: {
                    reference: randomUUID(),
                    total: (totalCents / 100).toFixed(2),
                    items: {
                        create: validSnapshots.map(
                            ({ lineTotalCents: _lineTotalCents, ...item }) => item,
                        ),
                    },
                },
                include: { items: true },
            });
        });

        if (!order) {
            return NextResponse.json(
                { error: "An item is unavailable or no longer has enough stock." },
                { status: 409 },
            );
        }

        return NextResponse.json(
            {
                id: order.id,
                reference: order.reference,
                status: order.status,
                total: Number(order.total),
                items: order.items.map((item) => ({
                    ...item,
                    unitPrice: Number(item.unitPrice),
                    lineTotal: Number(item.lineTotal),
                })),
            },
            { status: 201 },
        );
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            console.error("POST /api/order database error:", error);
        } else {
            console.error("POST /api/order:", error);
        }
        return NextResponse.json(
            { error: "Unable to save the order. Please try again." },
            { status: 500 },
        );
    }
}
