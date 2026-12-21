import "server-only";

import { recordAudit, type AuditActorInput } from "@/features/admin/audit-log/server";
import { VOIDABLE_STATUSES } from "@/features/admin/orders/constants";
import type { SaleAction } from "@/features/admin/sales/types";
import { prisma } from "@/server/infrastructure/prisma";

export class SaleActionError extends Error {
    constructor(message: string, public readonly status: number) {
        super(message);
        this.name = "SaleActionError";
    }
}

export async function applySaleAction(number: number, action: SaleAction, actor: AuditActorInput, reason?: string) {
    const adminId = actor.id;
    if (action === "VOID" && !reason?.trim()) {
        throw new SaleActionError("A reason is required to void a sale", 400);
    }

    return prisma.$transaction(async (tx) => {
        const lockedOrders = await tx.$queryRaw<Array<{ id: string }>>`
            SELECT "id" FROM "Order" WHERE "number" = ${number} FOR UPDATE
        `;
        if (lockedOrders.length === 0) throw new SaleActionError("Sale not found", 404);

        const order = await tx.order.findUnique({
            where: { id: lockedOrders[0].id },
            select: {
                id: true,
                status: true,
                source: true,
                items: {
                    select: {
                        productId: true,
                        variantId: true,
                        variantLabel: true,
                        productName: true,
                        quantity: true,
                    },
                },
            },
        });
        if (!order || order.source !== "WALK_IN") throw new SaleActionError("Sale not found", 404);
        if (!VOIDABLE_STATUSES.includes(order.status)) {
            throw new SaleActionError("Only completed sales can be voided or returned", 409);
        }

        const existingReturn = await tx.stockMovement.findFirst({
            where: { orderId: order.id, type: "RETURN" },
            select: { id: true },
        });
        if (existingReturn) throw new SaleActionError("This sale has already been returned", 409);

        const items = [...order.items].sort((a, b) => (a.variantId ?? "").localeCompare(b.variantId ?? ""));
        if (items.some((item) => !item.variantId)) {
            throw new SaleActionError(
                "A product on this sale no longer exists, so inventory cannot be restored safely",
                409,
            );
        }

        const updatedStocks: Array<{ variantId: string; productName: string; variantLabel: string | null; quantity: number; stockAfter: number }> = [];
        for (const item of items) {
            const variantId = item.variantId as string;
            const lineName = item.variantLabel && item.variantLabel !== "Default"
                ? `${item.productName} (${item.variantLabel})`
                : item.productName;
            const updated = await tx.productVariant.updateMany({
                where: { id: variantId },
                data: { stocks: { increment: item.quantity } },
            });
            if (updated.count !== 1) {
                throw new SaleActionError(`${lineName} no longer exists, so inventory cannot be restored safely`, 409);
            }
            const variant = await tx.productVariant.findUnique({
                where: { id: variantId },
                select: { stocks: true },
            });
            if (!variant) {
                throw new SaleActionError(`${lineName} no longer exists, so inventory cannot be restored safely`, 409);
            }
            updatedStocks.push({
                variantId,
                productName: item.productName,
                variantLabel: item.variantLabel,
                quantity: item.quantity,
                stockAfter: variant.stocks,
            });
        }

        const movementType = action === "RETURN" ? "RETURN" : "ADJUSTMENT";
        const note = action === "RETURN"
            ? `Returned sale #${number}`
            : `Voided sale #${number}: ${reason!.trim()}`;
        for (const item of updatedStocks) {
            await tx.stockMovement.create({
                data: {
                    variantId: item.variantId,
                    type: movementType,
                    delta: item.quantity,
                    stockAfter: item.stockAfter,
                    note,
                    orderId: order.id,
                    createdById: adminId,
                },
            });
        }

        if (action === "RETURN") {
            const returned = await tx.order.updateMany({
                where: { id: order.id, returnedAt: null },
                data: { returnedAt: new Date() },
            });
            if (returned.count !== 1) throw new SaleActionError("This sale has already been returned", 409);
        }

        if (action === "VOID") {
            const update = await tx.order.updateMany({
                where: { id: order.id, status: "COMPLETED" },
                data: {
                    status: "VOIDED",
                    voidedAt: new Date(),
                    voidedById: adminId,
                    voidReason: reason!.trim(),
                },
            });
            if (update.count !== 1) {
                throw new SaleActionError("This sale was just changed. Refresh and try again.", 409);
            }
        }
        await recordAudit(tx, actor, {
            action: action === "VOID" ? "sale.voided" : "sale.returned",
            entityType: "Order",
            entityId: order.id,
            summary: `${action === "VOID" ? "Voided" : "Returned"} sale #${number}`,
            metadata: {
                saleNumber: number,
                ...(action === "VOID" ? { reason: reason!.trim() } : {}),
                restoredStock: updatedStocks.map((item) => ({
                    product: item.productName,
                    variant: item.variantLabel,
                    quantity: item.quantity,
                })),
            },
        });

        return { number, action, status: action === "VOID" ? "VOIDED" : "COMPLETED" };
    });
}
