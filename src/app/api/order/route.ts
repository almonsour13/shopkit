import { createOrderSchema } from "@/features/order/schema";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import {
    getClientAddress,
    MAX_ONLINE_ORDERS_PER_WINDOW,
    ORDER_RATE_LIMIT_MESSAGE,
    ORDER_WINDOW_MS,
    takeOrderAttempt,
} from "@/server/order-rate-limit";

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/order" });
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json({ message: "Invalid JSON body." }, { status: 400 });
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

    const attempt = takeOrderAttempt(getClientAddress(request));
    if (!attempt.allowed) {
        return json(
            { message: ORDER_RATE_LIMIT_MESSAGE },
            {
                status: 429,
                headers: {
                    "Retry-After": String(attempt.retryAfterSeconds),
                    "Cache-Control": "private, no-store",
                },
            },
        );
    }

    try {
        const recentOrders = await prisma.order.count({
            where: {
                source: "ONLINE",
                createdAt: { gte: new Date(Date.now() - ORDER_WINDOW_MS) },
            },
        });
        if (recentOrders >= MAX_ONLINE_ORDERS_PER_WINDOW) {
            return json(
                { message: ORDER_RATE_LIMIT_MESSAGE },
                {
                    status: 429,
                    headers: {
                        "Retry-After": "60",
                        "Cache-Control": "private, no-store",
                    },
                },
            );
        }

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
                    costPrice: true,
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
                    // Keep the cost at order time so later price edits do not rewrite profit history.
                    unitCost: product.costPrice.toFixed(2),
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
                            unitCost: snapshot.unitCost,
                            quantity: snapshot.quantity,
                            lineTotal: snapshot.lineTotal,
                        })),
                    },
                },
                include: { items: true },
            });

            // Pending orders do not reserve stock; inventory is deducted on admin approval.
            return order;
        });

        if (!order) {
            return json(
                {
                    message:
                        "An item is unavailable or no longer has enough stock.",
                },
                { status: 409 },
            );
        }

        log.info("Online order placed", {
            orderId: order.id,
            orderNumber: order.number,
            itemCount: order.items.length,
            total: Number(order.total),
        });
        return json(
            {
                id: order.id,
                reference: String(order.number),
                status: order.status,
                total: Number(order.total),
                // Do not expose the internal cost snapshot in the public checkout response.
                items: order.items.map((item) => ({
                    id: item.id,
                    productId: item.productId,
                    productName: item.productName,
                    productSku: item.productSku,
                    unitPrice: Number(item.unitPrice),
                    quantity: item.quantity,
                    lineTotal: Number(item.lineTotal),
                })),
            },
            { status: 201 },
        );
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            log.error("Database error while saving online order", {
                error,
                itemCount: parsed.data.items.length,
            });
        } else {
            log.error("Failed to save online order", {
                error,
                itemCount: parsed.data.items.length,
            });
        }
        return json(
            { message: "Unable to save the order. Please try again." },
            { status: 500 },
        );
    }
}
