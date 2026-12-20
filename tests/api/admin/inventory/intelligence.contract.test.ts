import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        product: { findMany: vi.fn() },
        orderItem: { groupBy: vi.fn() },
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/admin/inventory/intelligence/route";

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1" } });
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.orderItem.groupBy.mockResolvedValue([]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/inventory/intelligence", () => {
    it("requires an admin session", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });
        const response = await GET();
        expect(response.status).toBe(401);
        expect(prismaMock.product.findMany).not.toHaveBeenCalled();
    });

    it("calculates sales velocity, stock coverage, and a 30-day restock target", async () => {
        prismaMock.product.findMany.mockResolvedValue([
            { id: "p1", name: "Fishing Rod", sku: "ROD-1", stocks: 10, lowStockAt: 5 },
            { id: "p2", name: "Reel", sku: "REL-1", stocks: 40, lowStockAt: 5 },
            { id: "p3", name: "No sales", sku: "NONE-1", stocks: 2, lowStockAt: 5 },
        ]);
        prismaMock.orderItem.groupBy.mockResolvedValue([
            { productId: "p1", _sum: { quantity: 30 } },
            { productId: "p2", _sum: { quantity: 30 } },
        ]);

        const response = await GET();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data).toHaveLength(1);
        expect(body.data[0]).toMatchObject({
            id: "p1",
            unitsSold: 30,
            averageDailySales: 1,
            daysOfStock: 10,
            recommendedRestock: 20,
        });
        expect(prismaMock.orderItem.groupBy).toHaveBeenCalledWith(expect.objectContaining({
            by: ["productId"],
            where: expect.objectContaining({
                order: expect.objectContaining({
                    status: { in: ["APPROVED", "COMPLETED"] },
                    returnedAt: null,
                }),
            }),
        }));
        expect(prismaMock.product.findMany).toHaveBeenCalledWith(expect.objectContaining({
            where: { deletedAt: null, status: "ACTIVE" },
        }));
    });

    it("returns an empty recommendation list when no products are projected to run low", async () => {
        prismaMock.product.findMany.mockResolvedValue([
            { id: "p1", name: "Fishing Rod", sku: "ROD-1", stocks: 100, lowStockAt: 5 },
        ]);
        prismaMock.orderItem.groupBy.mockResolvedValue([
            { productId: "p1", _sum: { quantity: 30 } },
        ]);

        const response = await GET();
        const body = await response.json();

        expect(body.data).toEqual([]);
    });
});
