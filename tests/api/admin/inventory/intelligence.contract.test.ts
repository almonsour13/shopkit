import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        productVariant: { findMany: vi.fn() },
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
    prismaMock.productVariant.findMany.mockResolvedValue([]);
    prismaMock.orderItem.groupBy.mockResolvedValue([]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

const variant = (
    id: string,
    name: string,
    stocks: number,
    label = "Default",
) => ({
    id,
    label,
    sku: `${id}-sku`,
    stocks,
    lowStockAt: 5,
    product: { id: `product-${id}`, slug: id, name },
});

describe("GET /api/admin/inventory/intelligence", () => {
    it("requires an admin session", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });
        const response = await GET();
        expect(response.status).toBe(401);
        expect(prismaMock.productVariant.findMany).not.toHaveBeenCalled();
    });

    it("calculates sales velocity per variant and a 30-day restock target", async () => {
        prismaMock.productVariant.findMany.mockResolvedValue([
            variant("v1", "Canvas Backpack", 10, "Medium"),
            variant("v2", "Notebook", 40),
            variant("v3", "No sales", 2),
        ]);
        prismaMock.orderItem.groupBy.mockResolvedValue([
            { variantId: "v1", _sum: { quantity: 30 } },
            { variantId: "v2", _sum: { quantity: 30 } },
        ]);

        const response = await GET();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data).toHaveLength(1);
        expect(body.data[0]).toMatchObject({
            id: "v1",
            variantId: "v1",
            productId: "product-v1",
            variantLabel: "Medium",
            name: "Canvas Backpack · Medium",
            unitsSold: 30,
            averageDailySales: 1,
            daysOfStock: 10,
            recommendedRestock: 20,
        });
        expect(prismaMock.orderItem.groupBy).toHaveBeenCalledWith(
            expect.objectContaining({
                by: ["variantId"],
                where: expect.objectContaining({
                    variantId: { not: null },
                    order: expect.objectContaining({
                        status: { in: ["APPROVED", "COMPLETED"] },
                        returnedAt: null,
                    }),
                }),
            }),
        );
        expect(prismaMock.productVariant.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    deletedAt: null,
                    isActive: true,
                    product: { deletedAt: null, status: "ACTIVE" },
                },
            }),
        );
    });

    it("returns an empty recommendation list when no variants are projected to run low", async () => {
        prismaMock.productVariant.findMany.mockResolvedValue([
            variant("v1", "Canvas Backpack", 100),
        ]);
        prismaMock.orderItem.groupBy.mockResolvedValue([
            { variantId: "v1", _sum: { quantity: 30 } },
        ]);

        const response = await GET();
        const body = await response.json();

        expect(body.data).toEqual([]);
    });
});
