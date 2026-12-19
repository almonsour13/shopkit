import "server-only";

import { isOrderEditable } from "@/features/admin/orders/constants";
import type {
    CreateWalkInOrderInput,
    UpdateOrderInput,
} from "@/features/admin/orders/schema";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import { categorySummarySelect } from "@/server/infrastructure/prisma/selects";

export class WalkInOrderStockConflict extends Error {
    constructor(productName: string) {
        super(`Not enough stock for ${productName}`);
        this.name = "WalkInOrderStockConflict";
    }
}

export class OrderEditError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
        this.name = "OrderEditError";
    }
}

export async function createWalkInOrder(
    input: CreateWalkInOrderInput,
    reviewedById: string,
) {
    return prisma.$transaction(async (transaction) => {
        const snapshots = [];

        for (const item of input.items) {
            const product = await transaction.product.findUnique({
                where: { id: item.id },
                select: {
                    id: true,
                    name: true,
                    sku: true,
                    price: true,
                    costPrice: true,
                    stocks: true,
                    status: true,
                    deletedAt: true,
                },
            });

            if (
                !product ||
                product.status !== "ACTIVE" ||
                product.deletedAt ||
                product.stocks < item.quantity
            ) {
                throw new WalkInOrderStockConflict(
                    product?.name ?? "the selected product",
                );
            }

            const decrement = await transaction.product.updateMany({
                where: {
                    id: product.id,
                    status: "ACTIVE",
                    deletedAt: null,
                    stocks: { gte: item.quantity },
                },
                data: { stocks: { decrement: item.quantity } },
            });

            if (decrement.count !== 1) {
                throw new WalkInOrderStockConflict(product.name);
            }

            const current = await transaction.product.findUnique({
                where: { id: product.id },
                select: { stocks: true },
            });
            if (!current) throw new WalkInOrderStockConflict(product.name);

            const unitPriceCents = Math.round(product.price.toNumber() * 100);
            const lineTotalCents = unitPriceCents * item.quantity;
            snapshots.push({
                productId: product.id,
                productName: product.name,
                productSku: product.sku,
                unitPrice: (unitPriceCents / 100).toFixed(2),
                unitCost: product.costPrice.toFixed(2),
                quantity: item.quantity,
                lineTotal: (lineTotalCents / 100).toFixed(2),
                lineTotalCents,
                stockAfter: current.stocks,
            });
        }

        const totalCents = snapshots.reduce(
            (total, item) => total + item.lineTotalCents,
            0,
        );
        const reviewedAt = new Date();
        const order = await transaction.order.create({
            data: {
                source: "WALK_IN",
                status: "COMPLETED",
                total: (totalCents / 100).toFixed(2),
                customerName: input.customerName || null,
                note: input.note || null,
                reviewedById,
                reviewedAt,
                completedAt: reviewedAt,
                    items: {
                        create: snapshots.map((item) => ({
                            productId: item.productId,
                            productName: item.productName,
                            productSku: item.productSku,
                            unitPrice: item.unitPrice,
                            unitCost: item.unitCost,
                            quantity: item.quantity,
                            lineTotal: item.lineTotal,
                        })),
                    },
            },
            select: { id: true, number: true, total: true, status: true, source: true },
        });

        for (const item of snapshots) {
            await transaction.stockMovement.create({
                data: {
                    productId: item.productId,
                    type: "SALE",
                    delta: -item.quantity,
                    stockAfter: item.stockAfter,
                    note: `Order #${order.number}`,
                    orderId: order.id,
                    createdById: reviewedById,
                },
            });
        }

        return {
            ...order,
            total: order.total.toNumber(),
        };
    });
}

export async function getAdminOrderDetails(number: number) {
    const order = await prisma.order.findUnique({
        where: { number },
        select: {
            id: true,
            number: true,
            status: true,
            source: true,
            total: true,
            customerName: true,
            customerContact: true,
            note: true,
            createdAt: true,
            updatedAt: true,
            reviewedAt: true,
            reviewedBy: { select: { name: true } },
            rejectionReason: true,
            completedAt: true,
            cancelledAt: true,
            voidedAt: true,
            voidReason: true,
            voidedBy: { select: { name: true } },
            returnedAt: true,
            items: {
                orderBy: { productName: "asc" },
                select: {
                    id: true,
                    productId: true,
                    productName: true,
                    productSku: true,
                    unitPrice: true,
                    quantity: true,
                    lineTotal: true,
                    product: {
                        select: {
                            id: true,
                            slug: true,
                            status: true,
                            deletedAt: true,
                            stocks: true,
                            lowStockAt: true,
                            price: true,
                            images: {
                                orderBy: { position: "asc" },
                                take: 1,
                                select: { url: true },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!order) return null;

    return {
        ...order,
        total: Number(order.total),
        items: order.items.map(({ product, unitPrice, lineTotal, ...item }) => ({
            ...item,
            unitPrice: Number(unitPrice),
            lineTotal: Number(lineTotal),
            product:
                product && !product.deletedAt
                    ? {
                          id: product.id,
                          slug: product.slug,
                          status: product.status,
                          stocks: product.stocks,
                          lowStockAt: product.lowStockAt,
                          price: Number(product.price),
                          imageUrl: product.images[0]?.url ?? null,
                      }
                    : null,
        })),
    };
}

export async function updatePendingOrder(
    number: number,
    input: UpdateOrderInput,
) {
    const expectedUpdatedAt = new Date(input.expectedUpdatedAt);
    if (Number.isNaN(expectedUpdatedAt.getTime())) {
        throw new OrderEditError(400, "Invalid order data.");
    }

    return prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { number },
            select: {
                id: true,
                status: true,
                updatedAt: true,
                items: {
                    select: {
                        id: true,
                        productId: true,
                        productName: true,
                        productSku: true,
                        unitPrice: true,
                        unitCost: true,
                        quantity: true,
                    },
                },
            },
        });

        if (!order) throw new OrderEditError(404, "Order not found");
        if (!isOrderEditable(order.status)) {
            throw new OrderEditError(409, "Only pending orders can be edited.");
        }
        if (order.updatedAt.getTime() !== expectedUpdatedAt.getTime()) {
            throw new OrderEditError(
                409,
                "This order was just changed by someone else. Refresh and try again.",
            );
        }

        const existingById = new Map(
            order.items.map((item) => [item.id, item]),
        );
        const productIds = [
            ...new Set(
                input.items
                    .map((item) => item.productId)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];
        const products = productIds.length
            ? await tx.product.findMany({
                  where: { id: { in: productIds } },
                  select: {
                      id: true,
                      name: true,
                      sku: true,
                      price: true,
                      costPrice: true,
                      stocks: true,
                      status: true,
                      deletedAt: true,
                  },
              })
            : [];
        const productsById = new Map(
            products.map((product) => [product.id, product]),
        );

        const keptItemIds = new Set<string>();
        const updates: Array<{
            id: string;
            quantity: number;
            lineTotal: string;
        }> = [];
        const creates: Array<{
            productId: string;
            productName: string;
            productSku: string;
            unitPrice: string;
            unitCost: string;
            quantity: number;
            lineTotal: string;
        }> = [];
        let totalCents = 0;

        for (const item of input.items) {
            if (item.orderItemId) {
                const existing = existingById.get(item.orderItemId);
                if (!existing) {
                    throw new OrderEditError(
                        400,
                        "This order item no longer exists. Refresh and try again.",
                    );
                }
                if (existing.productId !== item.productId) {
                    throw new OrderEditError(
                        400,
                        "This order item doesn't match the order. Refresh and try again.",
                    );
                }
                if (keptItemIds.has(existing.id)) {
                    throw new OrderEditError(
                        400,
                        "Each order item may only appear once.",
                    );
                }
                keptItemIds.add(existing.id);

                const product = existing.productId
                    ? productsById.get(existing.productId)
                    : undefined;
                const available = Boolean(
                    product && product.status === "ACTIVE" && !product.deletedAt,
                );

                if (item.quantity > existing.quantity) {
                    if (!existing.productId || !product) {
                        throw new OrderEditError(
                            409,
                            `${existing.productName} no longer exists.`,
                        );
                    }
                    if (!available) {
                        throw new OrderEditError(
                            409,
                            `${existing.productName} is no longer available.`,
                        );
                    }
                    if (product.stocks < item.quantity) {
                        throw new OrderEditError(
                            409,
                            `Not enough stock for ${existing.productName}.`,
                        );
                    }
                }

                const unitPriceCents = Math.round(
                    Number(existing.unitPrice) * 100,
                );
                const lineTotalCents = unitPriceCents * item.quantity;
                totalCents += lineTotalCents;
                updates.push({
                    id: existing.id,
                    quantity: item.quantity,
                    lineTotal: (lineTotalCents / 100).toFixed(2),
                });
                continue;
            }

            if (!item.productId) {
                throw new OrderEditError(
                    400,
                    "Choose a product for each new order item.",
                );
            }

            const product = productsById.get(item.productId);
            if (!product || product.status !== "ACTIVE" || product.deletedAt) {
                throw new OrderEditError(
                    409,
                    `${product?.name ?? "The selected product"} is no longer available.`,
                );
            }
            if (product.stocks < item.quantity) {
                throw new OrderEditError(
                    409,
                    `Not enough stock for ${product.name}.`,
                );
            }

            const unitPriceCents = Math.round(product.price.toNumber() * 100);
            const lineTotalCents = unitPriceCents * item.quantity;
            totalCents += lineTotalCents;
            creates.push({
                productId: product.id,
                productName: product.name,
                productSku: product.sku,
                unitPrice: (unitPriceCents / 100).toFixed(2),
                unitCost: product.costPrice.toFixed(2),
                quantity: item.quantity,
                lineTotal: (lineTotalCents / 100).toFixed(2),
            });
        }

        const { count } = await tx.order.updateMany({
            where: {
                id: order.id,
                status: "PENDING",
                updatedAt: expectedUpdatedAt,
            },
            data: {
                total: (totalCents / 100).toFixed(2),
                customerName: input.customerName || null,
                customerContact: input.customerContact || null,
                note: input.note || null,
            },
        });
        if (count === 0) {
            throw new OrderEditError(
                409,
                "This order was just changed by someone else. Refresh and try again.",
            );
        }

        const removedIds = order.items
            .filter((item) => !keptItemIds.has(item.id))
            .map((item) => item.id);
        if (removedIds.length > 0) {
            await tx.orderItem.deleteMany({
                where: { orderId: order.id, id: { in: removedIds } },
            });
        }

        for (const update of updates) {
            await tx.orderItem.update({
                where: { id: update.id },
                data: {
                    quantity: update.quantity,
                    lineTotal: update.lineTotal,
                },
            });
        }

        if (creates.length > 0) {
            await tx.orderItem.createMany({
                data: creates.map((item) => ({
                    ...item,
                    orderId: order.id,
                })),
            });
        }

        return { number, total: totalCents / 100 };
    });
}

export async function findOrderProductOptions(
    where: Prisma.ProductWhereInput,
    skip: number,
    take: number,
) {
    const [rows, total] = await prisma.$transaction([
        prisma.product.findMany({
            where,
            select: {
                id: true,
                slug: true,
                sku: true,
                name: true,
                description: true,
                price: true,
                stocks: true,
                lowStockAt: true,
                featured: true,
                images: {
                    select: { url: true },
                    orderBy: { position: "asc" },
                    take: 1,
                },
                category: { select: categorySummarySelect },
            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip,
            take,
        }),
        prisma.product.count({ where }),
    ]);

    return {
        items: rows.map(({ price, images, ...product }) => ({
            ...product,
            price: price.toNumber(),
            images: images.map((image) => image.url),
        })),
        total,
    };
}
