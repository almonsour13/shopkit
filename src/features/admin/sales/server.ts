import "server-only";

import { VOIDABLE_STATUSES } from "@/features/admin/orders/constants"; // CHANGED: shared rule
import type { SaleAction } from "@/features/admin/sales/types";
import { prisma } from "@/server/infrastructure/prisma";

export class SaleActionError extends Error {
    constructor(
        message: string,
        public readonly status: number,
    ) {
        super(message);
        this.name = "SaleActionError";
    }
}

export async function applySaleAction(
    number: number,
    action: SaleAction,
    adminId: string,
) {
    return prisma.$transaction(async (tx) => {
        const lockedOrders = await tx.$queryRaw<Array<{ id: string }>>`
            SELECT "id" FROM "Order" WHERE "number" = ${number} FOR UPDATE
        `;
        if (lockedOrders.length === 0) {
            throw new SaleActionError("Sale not found", 404);
        }

        const order = await tx.order.findUnique({
            where: { id: lockedOrders[0].id },
            select: {
                id: true,
                status: true,
                source: true,
                items: {
                    select: {
                        productId: true,
                        productName: true,
                        quantity: true,
                    },
                },
            },
        });
        if (!order || order.source !== "WALK_IN") {
            throw new SaleActionError("Sale not found", 404);
        }
        // CHANGED: uses VOIDABLE_STATUSES instead of a hard-coded status
        if (!VOIDABLE_STATUSES.includes(order.status)) {
            throw new SaleActionError(
                "Only completed sales can be voided or returned",
                409,
            );
        }

        const existingReturn = await tx.stockMovement.findFirst({
            where: { orderId: order.id, type: "RETURN" },
            select: { id: true },
        });
        if (existingReturn) {
            throw new SaleActionError(
                "This sale has already been returned",
                409,
            );
        }

        const items = [...order.items].sort((a, b) =>
            (a.productId ?? "").localeCompare(b.productId ?? ""),
        );
        if (items.some((item) => !item.productId)) {
            throw new SaleActionError(
                "A product on this sale no longer exists, so inventory cannot be restored safely",
                409,
            );
        }

        const updatedStocks: Array<{
            productId: string;
            productName: string;
            quantity: number;
            stockAfter: number;
        }> = [];

        for (const item of items) {
            const productId = item.productId as string;
            const updated = await tx.product.updateMany({
                where: { id: productId },
                data: { stocks: { increment: item.quantity } },
            });
            if (updated.count !== 1) {
                throw new SaleActionError(
                    `${item.productName} no longer exists, so inventory cannot be restored safely`,
                    409,
                );
            }
            const product = await tx.product.findUnique({
                where: { id: productId },
                select: { stocks: true },
            });
            if (!product) {
                throw new SaleActionError(
                    `${item.productName} no longer exists, so inventory cannot be restored safely`,
                    409,
                );
            }
            updatedStocks.push({
                productId,
                productName: item.productName,
                quantity: item.quantity,
                stockAfter: product.stocks,
            });
        }

        const movementType = action === "RETURN" ? "RETURN" : "ADJUSTMENT";
        const note =
            action === "RETURN"
                ? `Returned sale #${number}`
                : `Voided sale #${number}`;

        for (const item of updatedStocks) {
            await tx.stockMovement.create({
                data: {
                    productId: item.productId,
                    type: movementType,
                    delta: item.quantity,
                    stockAfter: item.stockAfter,
                    note,
                    orderId: order.id,
                    createdById: adminId,
                },
            });
        }

        // CHANGED: a return stamps Order.returnedAt so revenue queries can exclude it.
        // The status stays COMPLETED. `returnedAt: null` makes a second return fail.
        if (action === "RETURN") {
            const returned = await tx.order.updateMany({
                where: { id: order.id, returnedAt: null },
                data: { returnedAt: new Date() },
            });
            if (returned.count !== 1) {
                throw new SaleActionError(
                    "This sale has already been returned",
                    409,
                );
            }
        }

        if (action === "VOID") {
            const update = await tx.order.updateMany({
                where: { id: order.id, status: "COMPLETED" },
                // CHANGED: void sets VOIDED + audit fields instead of CANCELLED
                data: {
                    status: "VOIDED",
                    voidedAt: new Date(),
                    voidedById: adminId,
                },
            });
            if (update.count !== 1) {
                throw new SaleActionError(
                    "This sale was just changed. Refresh and try again.",
                    409,
                );
            }
        }

        return {
            number,
            action,
            status: action === "VOID" ? "VOIDED" : "COMPLETED", // CHANGED: was CANCELLED
        };
    });
}
