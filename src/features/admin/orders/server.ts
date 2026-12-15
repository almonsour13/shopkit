import "server-only";

import type { CreateWalkInOrderInput } from "@/features/admin/orders/schema";
import { prisma } from "@/server/infrastructure/prisma";

export class WalkInOrderStockConflict extends Error {
    constructor(productName: string) {
        super(`Not enough stock for ${productName}`);
        this.name = "WalkInOrderStockConflict";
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
