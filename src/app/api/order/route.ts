import { createOrderSchema } from "@/features/order/schema";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

class OrderStockConflict extends Error {}

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body." },
            { status: 400 },
        );
    }

    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid order data.",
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
                select: {
                    id: true,
                    sku: true,
                    name: true,
                    price: true,
                    stocks: true,
                },
            });
            const byId = new Map(
                products.map((product) => [product.id, product]),
            );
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
            const order = await transaction.order.create({
                data: {
                    total: (totalCents / 100).toFixed(2),
                    items: {
                        create: validSnapshots.map((snapshot) => ({
                            productId: snapshot.productId,
                            productName: snapshot.productName,
                            productSku: snapshot.productSku,
                            unitPrice: snapshot.unitPrice,
                            quantity: snapshot.quantity,
                            lineTotal: snapshot.lineTotal,
                        })),
                    },
                },
                include: { items: true },
            });

            for (const snapshot of validSnapshots) {
                const updated = await transaction.product.updateMany({
                    where: {
                        id: snapshot.productId,
                        stocks: { gte: snapshot.quantity },
                    },
                    data: {
                        stocks: { decrement: snapshot.quantity },
                    },
                });

                if (updated.count !== 1) throw new OrderStockConflict();

                const product = await transaction.product.findUnique({
                    where: { id: snapshot.productId },
                    select: { stocks: true },
                });
                if (!product) throw new OrderStockConflict();

                await transaction.stockMovement.create({
                    data: {
                        productId: snapshot.productId,
                        type: "SALE",
                        delta: -snapshot.quantity,
                        stockAfter: product.stocks,
                        note: `Order #${order.number}`,
                    },
                });
            }

            return order;
        });

        if (!order) {
            return json(
                {
                    message: "An item is unavailable or no longer has enough stock.",
                },
                { status: 409 },
            );
        }

        return json(
            {
                id: order.id,
                reference: String(order.number),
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
        if (error instanceof OrderStockConflict) {
            return json(
                {
                    message: "An item is unavailable or no longer has enough stock.",
                },
                { status: 409 },
            );
        }
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            console.error("POST /api/order database message:", error);
        } else {
            console.error("POST /api/order:", error);
        }
        return json(
            { message: "Unable to save the order. Please try again." },
            { status: 500 },
        );
    }
}
