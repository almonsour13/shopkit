import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        order: { findMany: vi.fn() },
        orderItem: { findMany: vi.fn() },
        stockMovement: { groupBy: vi.fn() },
        productVariant: { findMany: vi.fn() },
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/admin/reports/route";

const request = (query: string) => new Request(`http://localhost/api/admin/reports?${query}`);

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", dataScopes: { sales: "ALL" as const } } });
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.orderItem.findMany.mockResolvedValue([]);
    prismaMock.stockMovement.groupBy.mockResolvedValue([]);
    prismaMock.productVariant.findMany.mockResolvedValue([]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/reports", () => {
    it("requires an admin session", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });
        const response = await GET(request("from=2026-12-01&to=2026-12-18"));
        expect(response.status).toBe(401);
    });

    it("rejects invalid and reversed date ranges", async () => {
        const invalid = await GET(request("from=2026-13-01&to=2026-12-18"));
        const reversed = await GET(request("from=2026-12-19&to=2026-12-18"));
        expect(invalid.status).toBe(400);
        expect(reversed.status).toBe(400);
        expect(prismaMock.order.findMany).not.toHaveBeenCalled();
    });

    it("limits report windows to 366 calendar days", async () => {
        const response = await GET(request("from=2025-01-01&to=2026-01-02"));
        expect(response.status).toBe(400);
        expect(prismaMock.order.findMany).not.toHaveBeenCalled();
    });

    it("aggregates sales, product profit, source mix, stock activity, and inventory value", async () => {
        prismaMock.order.findMany.mockResolvedValue([
            { source: "ONLINE", total: "100.00", createdAt: new Date("2026-12-01T12:00:00.000Z") },
            { source: "WALK_IN", total: "50.00", createdAt: new Date("2026-12-02T12:00:00.000Z") },
        ]);
        prismaMock.orderItem.findMany.mockResolvedValue([
            { productId: "p1", productName: "Desk Lamp", productSku: "LAMP-1", quantity: 2, lineTotal: "100.00", unitCost: "30.00", order: { createdAt: new Date("2026-12-01T12:00:00.000Z") } },
            { productId: "p2", productName: "Notebook", productSku: "NOTE-1", quantity: 1, lineTotal: "50.00", unitCost: "20.00", order: { createdAt: new Date("2026-12-02T12:00:00.000Z") } },
        ]);
        prismaMock.stockMovement.groupBy.mockResolvedValue([
            { type: "RESTOCK", _count: { _all: 2 }, _sum: { delta: 15 } },
        ]);
        prismaMock.productVariant.findMany.mockResolvedValue([
            { stocks: 3, costPrice: "30.00" },
            { stocks: 2, costPrice: "20.00" },
        ]);

        const response = await GET(request("from=2026-12-01&to=2026-12-02"));
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.summary).toEqual({
            revenue: 150,
            cost: 80,
            profit: 70,
            orders: 2,
            unitsSold: 3,
            averageOrderValue: 75,
            inventoryValue: 130,
        });
        expect(body.daily).toEqual([
            { date: "2026-12-01", revenue: 100, profit: 40, orders: 1 },
            { date: "2026-12-02", revenue: 50, profit: 30, orders: 1 },
        ]);
        expect(body.sources).toEqual([
            { source: "ONLINE", orders: 1, revenue: 100 },
            { source: "WALK_IN", orders: 1, revenue: 50 },
        ]);
        expect(body.topProducts[0]).toMatchObject({
            name: "Desk Lamp", unitsSold: 2, revenue: 100, cost: 60, profit: 40,
        });
        expect(body.stockMovements).toEqual([
            { type: "RESTOCK", count: 2, units: 15 },
        ]);
        expect(prismaMock.order.findMany).toHaveBeenCalledWith(expect.objectContaining({
            where: expect.objectContaining({
                status: { in: ["APPROVED", "COMPLETED"] },
                returnedAt: null,
                createdAt: {
                    gte: new Date("2026-12-01T00:00:00.000Z"),
                    lt: new Date("2026-12-03T00:00:00.000Z"),
                },
            }),
        }));
    });
});
