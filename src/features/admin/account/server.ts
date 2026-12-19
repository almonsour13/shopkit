import "server-only";

import { prisma } from "@/server/infrastructure/prisma";

export const ACTIVITY_DAYS = 30;

export type AdminActivity = {
    days: number;
    onlineOrdersReviewed: number;
    walkInSales: number;
    stockUpdates: number;
    productsAdded: number;
    salesVoided: number;
    lastActiveAt: Date | null;
};

// New: what this admin has done recently, read from the audit columns the app
// already fills in (reviewedById, voidedById, createdById). Nothing new is stored.
export async function getAdminActivity(
    adminId: string,
    now: Date = new Date(),
): Promise<AdminActivity> {
    const since = new Date(now.getTime() - ACTIVITY_DAYS * 24 * 60 * 60 * 1000);

    const [
        onlineOrdersReviewed,
        walkInSales,
        stockUpdates,
        productsAdded,
        salesVoided,
        lastReview,
        lastMovement,
        lastProduct,
    ] = await Promise.all([
        prisma.order.count({
            where: {
                reviewedById: adminId,
                source: "ONLINE",
                reviewedAt: { gte: since },
            },
        }),
        prisma.order.count({
            where: {
                reviewedById: adminId,
                source: "WALK_IN",
                reviewedAt: { gte: since },
            },
        }),
        // restocks, adjustments and returns; sales are counted above
        prisma.stockMovement.count({
            where: {
                createdById: adminId,
                createdAt: { gte: since },
                type: { in: ["RESTOCK", "ADJUSTMENT", "RETURN"] },
            },
        }),
        prisma.product.count({
            where: {
                createdById: adminId,
                createdAt: { gte: since },
                deletedAt: null,
            },
        }),
        prisma.order.count({
            where: { voidedById: adminId, voidedAt: { gte: since } },
        }),
        prisma.order.aggregate({
            where: { reviewedById: adminId },
            _max: { reviewedAt: true },
        }),
        prisma.stockMovement.aggregate({
            where: { createdById: adminId },
            _max: { createdAt: true },
        }),
        prisma.product.aggregate({
            where: { createdById: adminId },
            _max: { createdAt: true },
        }),
    ]);

    const latest = [
        lastReview._max.reviewedAt,
        lastMovement._max.createdAt,
        lastProduct._max.createdAt,
    ].filter((date): date is Date => date instanceof Date);

    return {
        days: ACTIVITY_DAYS,
        onlineOrdersReviewed,
        walkInSales,
        stockUpdates,
        productsAdded,
        salesVoided,
        lastActiveAt: latest.length
            ? new Date(Math.max(...latest.map((date) => date.getTime())))
            : null,
    };
}
