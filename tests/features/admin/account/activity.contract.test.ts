import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        order: { count: vi.fn(), aggregate: vi.fn() },
        stockMovement: { count: vi.fn(), aggregate: vi.fn() },
        product: { count: vi.fn(), aggregate: vi.fn() },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { getAdminActivity } from "@/features/admin/account/server";

const now = new Date("2026-12-19T00:00:00.000Z");

beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.order.count.mockResolvedValue(0);
    prismaMock.stockMovement.count.mockResolvedValue(0);
    prismaMock.product.count.mockResolvedValue(0);
    prismaMock.order.aggregate.mockResolvedValue({ _max: { reviewedAt: null } });
    prismaMock.stockMovement.aggregate.mockResolvedValue({ _max: { createdAt: null } });
    prismaMock.product.aggregate.mockResolvedValue({ _max: { createdAt: null } });
});

describe("getAdminActivity", () => {
    it("counts the last 30 days for this admin only", async () => {
        prismaMock.order.count
            .mockResolvedValueOnce(4) // online reviewed
            .mockResolvedValueOnce(9) // walk-in
            .mockResolvedValueOnce(1); // voided
        prismaMock.stockMovement.count.mockResolvedValue(6);
        prismaMock.product.count.mockResolvedValue(2);

        const activity = await getAdminActivity("admin-1", now);

        expect(activity).toMatchObject({
            days: 30,
            onlineOrdersReviewed: 4,
            walkInSales: 9,
            stockUpdates: 6,
            productsAdded: 2,
            salesVoided: 1,
            lastActiveAt: null,
        });

        const since = new Date("2026-11-19T00:00:00.000Z");
        expect(prismaMock.order.count).toHaveBeenNthCalledWith(1, {
            where: { reviewedById: "admin-1", source: "ONLINE", reviewedAt: { gte: since } },
        });
        expect(prismaMock.order.count).toHaveBeenNthCalledWith(2, {
            where: { reviewedById: "admin-1", source: "WALK_IN", reviewedAt: { gte: since } },
        });
        expect(prismaMock.stockMovement.count).toHaveBeenCalledWith({
            where: {
                createdById: "admin-1",
                createdAt: { gte: since },
                type: { in: ["RESTOCK", "ADJUSTMENT", "RETURN"] },
            },
        });
    });

    it("reports the most recent of review, stock and product activity", async () => {
        prismaMock.order.aggregate.mockResolvedValue({
            _max: { reviewedAt: new Date("2026-12-10T00:00:00.000Z") },
        });
        prismaMock.stockMovement.aggregate.mockResolvedValue({
            _max: { createdAt: new Date("2026-12-17T09:30:00.000Z") },
        });
        prismaMock.product.aggregate.mockResolvedValue({
            _max: { createdAt: new Date("2026-11-01T00:00:00.000Z") },
        });

        const activity = await getAdminActivity("admin-1", now);

        expect(activity.lastActiveAt).toEqual(new Date("2026-12-17T09:30:00.000Z"));
    });
});
