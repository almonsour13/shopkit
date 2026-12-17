import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requireAdmin: vi.fn() },
    prismaMock: {
        product: {
            count: vi.fn(),
            fields: { lowStockAt: "LOW_STOCK_AT_FIELD" },
            findMany: vi.fn(),
        },
        category: { count: vi.fn() },
        // CHANGED: added aggregate (used for the returned-orders total)
        order: { findMany: vi.fn(), groupBy: vi.fn(), aggregate: vi.fn() },
        orderItem: { groupBy: vi.fn() },
        stockMovement: { findMany: vi.fn() },
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { GET as getInventoryAttention } from "@/app/api/admin/dashboard/inventory-attention/route";
import { GET as getDashboardMetrics } from "@/app/api/admin/dashboard/metrics/route";
import { GET as getRecentOrders } from "@/app/api/admin/dashboard/recent-orders/route";
import { GET as getRecentStockActivity } from "@/app/api/admin/dashboard/recent-stock-activity/route";
import { GET as getDashboard } from "@/app/api/admin/dashboard/route";
import { GET as getSalesTrend } from "@/app/api/admin/dashboard/sales-trend/route";
import { GET as getTopProducts } from "@/app/api/admin/dashboard/top-products/route";

const request = (url: string) => new Request(`http://localhost${url}`);
const admin = { id: "admin-1", name: "Store Admin" };

beforeEach(() => {
    vi.clearAllMocks();
    // CHANGED: default returned-orders total is empty
    prismaMock.order.aggregate.mockResolvedValue({ _sum: { total: null } });
    authMock.requireAdmin.mockResolvedValue(admin);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

const dashboardRoutes = [
    ["dashboard", () => getDashboard(), "/api/admin/dashboard"],
    ["metrics", () => getDashboardMetrics(), "/api/admin/dashboard/metrics"],
    [
        "sales trend",
        () => getSalesTrend(request("/api/admin/dashboard/sales-trend")),
        "/api/admin/dashboard/sales-trend",
    ],
    [
        "top products",
        () => getTopProducts(),
        "/api/admin/dashboard/top-products",
    ],
    [
        "recent orders",
        () => getRecentOrders(),
        "/api/admin/dashboard/recent-orders",
    ],
    [
        "inventory attention",
        () => getInventoryAttention(),
        "/api/admin/dashboard/inventory-attention",
    ],
    [
        "recent stock activity",
        () => getRecentStockActivity(),
        "/api/admin/dashboard/recent-stock-activity",
    ],
] as const;

describe("admin dashboard API response contracts", () => {
    it.each(dashboardRoutes)(
        "requires admin access for %s",
        async (_name, handler) => {
            authMock.requireAdmin.mockResolvedValue(null);

            const response = await handler();

            expect(response.status).toBe(401);
            await expect(response.json()).resolves.toEqual({
                message: "Unauthorized",
            });
        },
    );

    it("returns consolidated dashboard metrics and recent activity", async () => {
        prismaMock.product.count
            .mockResolvedValueOnce(10)
            .mockResolvedValueOnce(8)
            .mockResolvedValueOnce(3)
            .mockResolvedValueOnce(1);
        prismaMock.category.count.mockResolvedValue(4);
        prismaMock.order.groupBy.mockResolvedValue([
            {
                status: "PENDING",
                _count: { _all: 2 },
                _sum: { total: "30.00" },
            },
            {
                status: "APPROVED",
                _count: { _all: 3 },
                _sum: { total: "120.50" },
            },
            { status: "COMPLETED", _count: { _all: 1 }, _sum: { total: "20" } },
        ]);
        prismaMock.product.findMany.mockResolvedValue([
            { id: "product-1", stocks: 1 },
        ]);
        prismaMock.order.findMany.mockResolvedValue([
            { id: "order-1", total: "42.75", number: 1001 },
        ]);
        prismaMock.stockMovement.findMany.mockResolvedValue([
            { id: "movement-1" },
        ]);

        const response = await getDashboard();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            metrics: {
                products: 10,
                activeProducts: 8,
                categories: 4,
                orders: 6,
                pendingOrders: 2,
                revenue: 140.5,
                attention: 3,
                out: 1,
            },
            ordersByStatus: { PENDING: 2, APPROVED: 3, COMPLETED: 1 },
            attentionItems: [{ id: "product-1", stocks: 1 }],
            recentOrders: [{ id: "order-1", total: 42.75, number: 1001 }],
            recentMovements: [{ id: "movement-1" }],
        });
    });

    it("returns standalone metrics with approved revenue and pending counts", async () => {
        prismaMock.product.count
            .mockResolvedValueOnce(10)
            .mockResolvedValueOnce(8)
            .mockResolvedValueOnce(3)
            .mockResolvedValueOnce(1);
        prismaMock.category.count.mockResolvedValue(4);
        prismaMock.order.groupBy.mockResolvedValue([
            { status: "PENDING", _count: { _all: 2 }, _sum: { total: "80" } },
            {
                status: "APPROVED",
                _count: { _all: 3 },
                _sum: { total: "120.50" },
            },
            { status: "CANCELLED", _count: { _all: 1 }, _sum: { total: "25" } },
        ]);

        const response = await getDashboardMetrics();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            products: 10,
            activeProducts: 8,
            categories: 4,
            orders: 6,
            pendingOrders: 2,
            revenue: 120.5,
            attention: 3,
            out: 1,
        });
    });

    it.each([
        { days: 7, startDate: "2026-12-09" },
        { days: 30, startDate: "2026-11-16" },
        { days: 90, startDate: "2026-09-17" },
    ])(
        "returns a zero-filled sales trend for $days days",
        async ({ days, startDate }) => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-12-15T23:45:00.000Z"));
            prismaMock.order.findMany.mockResolvedValue([]);

            try {
                const response = await getSalesTrend(
                    request(`/api/admin/dashboard/sales-trend?days=${days}`),
                );
                const body = await response.json();

                expect(response.status).toBe(200);
                expect(body.days).toBe(days);
                expect(body.revenue).toBe(0);
                expect(body.orders).toBe(0);
                expect(body.points).toHaveLength(days);
                expect(
                    body.points.every(
                        (point: { revenue: number; orders: number }) =>
                            point.revenue === 0 && point.orders === 0,
                    ),
                ).toBe(true);
                expect(body.points[0].date).toBe(startDate);
                expect(body.points[days - 1].date).toBe("2026-12-15");
                expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                    expect.objectContaining({
                        where: {
                            status: { in: ["APPROVED", "COMPLETED"] },
                            returnedAt: null, // CHANGED: returned orders excluded
                            createdAt: {
                                gte: new Date(`${startDate}T00:00:00.000Z`),
                                lt: new Date("2026-12-16T00:00:00.000Z"),
                            },
                        },
                    }),
                );
            } finally {
                vi.useRealTimers();
            }
        },
    );

    it("includes orders at the UTC start boundary through the selected final day", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-15T23:45:00.000Z"));
        prismaMock.order.findMany.mockResolvedValue([
            { createdAt: new Date("2026-12-09T00:00:00.000Z"), total: "10.25" },
            { createdAt: new Date("2026-12-15T23:59:59.999Z"), total: "3.75" },
        ]);

        try {
            const response = await getSalesTrend(
                request("/api/admin/dashboard/sales-trend?days=7"),
            );
            const body = await response.json();

            expect(response.status).toBe(200);
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: {
                        status: { in: ["APPROVED", "COMPLETED"] },
                        returnedAt: null, // CHANGED: returned orders excluded
                        createdAt: {
                            gte: new Date("2026-12-09T00:00:00.000Z"),
                            lt: new Date("2026-12-16T00:00:00.000Z"),
                        },
                    },
                }),
            );
            expect(body.points[0]).toEqual({
                date: "2026-12-09",
                revenue: 10.25,
                orders: 1,
            });
            expect(body.points[6]).toEqual({
                date: "2026-12-15",
                revenue: 3.75,
                orders: 1,
            });
            expect(body.revenue).toBe(14);
            expect(body.orders).toBe(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it("keeps sales-trend day boundaries in UTC under a non-UTC process timezone", async () => {
        const originalTimezone = process.env.TZ;
        process.env.TZ = "America/Los_Angeles";
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-01-01T01:00:00.000Z"));
        prismaMock.order.findMany.mockResolvedValue([
            { createdAt: new Date("2025-12-26T00:00:00.000Z"), total: "11" },
            { createdAt: new Date("2026-01-01T00:00:00.000Z"), total: "9" },
        ]);

        try {
            const response = await getSalesTrend(
                request("/api/admin/dashboard/sales-trend?days=7"),
            );
            const body = await response.json();

            expect(response.status).toBe(200);
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        createdAt: {
                            gte: new Date("2025-12-26T00:00:00.000Z"),
                            lt: new Date("2026-01-02T00:00:00.000Z"),
                        },
                    }),
                }),
            );
            expect(
                body.points.map((point: { date: string }) => point.date),
            ).toEqual([
                "2025-12-26",
                "2025-12-27",
                "2025-12-28",
                "2025-12-29",
                "2025-12-30",
                "2025-12-31",
                "2026-01-01",
            ]);
            expect(body.points[0]).toEqual({
                date: "2025-12-26",
                revenue: 11,
                orders: 1,
            });
            expect(body.points[6]).toEqual({
                date: "2026-01-01",
                revenue: 9,
                orders: 1,
            });
        } finally {
            vi.useRealTimers();
            if (originalTimezone === undefined) {
                delete process.env.TZ;
            } else {
                process.env.TZ = originalTimezone;
            }
        }
    });

    it("keeps February 29 in the UTC sales-trend range during a leap year", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-03-01T00:30:00.000Z"));
        prismaMock.order.findMany.mockResolvedValue([
            { createdAt: new Date("2024-02-29T14:00:00.000Z"), total: "28.50" },
            { createdAt: new Date("2024-03-01T00:00:00.000Z"), total: "7.50" },
        ]);

        try {
            const response = await getSalesTrend(
                request("/api/admin/dashboard/sales-trend?days=7"),
            );
            const body = await response.json();

            expect(response.status).toBe(200);
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        createdAt: {
                            gte: new Date("2024-02-24T00:00:00.000Z"),
                            lt: new Date("2024-03-02T00:00:00.000Z"),
                        },
                    }),
                }),
            );
            expect(
                body.points.map((point: { date: string }) => point.date),
            ).toEqual([
                "2024-02-24",
                "2024-02-25",
                "2024-02-26",
                "2024-02-27",
                "2024-02-28",
                "2024-02-29",
                "2024-03-01",
            ]);
            expect(body.points[5]).toEqual({
                date: "2024-02-29",
                revenue: 28.5,
                orders: 1,
            });
            expect(body.points[6]).toEqual({
                date: "2024-03-01",
                revenue: 7.5,
                orders: 1,
            });
        } finally {
            vi.useRealTimers();
        }
    });

    it("defaults unsupported sales-trend ranges to 30 days", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-15T12:30:00.000Z"));
        prismaMock.order.findMany.mockResolvedValue([]);

        try {
            const response = await getSalesTrend(
                request("/api/admin/dashboard/sales-trend?days=8"),
            );
            const body = await response.json();

            expect(response.status).toBe(200);
            expect(body.days).toBe(30);
            expect(body.points).toHaveLength(30);
            expect(body.points[0].date).toBe("2026-11-16");
            expect(body.points[29].date).toBe("2026-12-15");
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        createdAt: {
                            gte: new Date("2026-11-16T00:00:00.000Z"),
                            lt: new Date("2026-12-16T00:00:00.000Z"),
                        },
                    }),
                }),
            );
        } finally {
            vi.useRealTimers();
        }
    });

    it("uses the same inclusive UTC calendar window for top products", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-15T23:45:00.000Z"));
        prismaMock.orderItem.groupBy.mockResolvedValue([]);
        prismaMock.product.findMany.mockResolvedValue([]);

        try {
            const response = await getTopProducts();
            const body = await response.json();

            expect(response.status).toBe(200);
            expect(body).toEqual({ days: 30, items: [] });
            expect(prismaMock.orderItem.groupBy).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        order: expect.objectContaining({
                            createdAt: {
                                gte: new Date("2026-11-16T00:00:00.000Z"),
                                lt: new Date("2026-12-16T00:00:00.000Z"),
                            },
                        }),
                    }),
                }),
            );
        } finally {
            vi.useRealTimers();
        }
    });

    it("returns top products with normalized aggregate values", async () => {
        prismaMock.orderItem.groupBy.mockResolvedValue([
            {
                productId: "product-1",
                _sum: { quantity: 6, lineTotal: "84.50" },
            },
        ]);
        prismaMock.product.findMany.mockResolvedValue([
            { id: "product-1", name: "Daily Pack", stocks: 12 },
        ]);

        const response = await getTopProducts();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            days: 30,
            items: [
                {
                    id: "product-1",
                    name: "Daily Pack",
                    stocks: 12,
                    unitsSold: 6,
                    revenue: 84.5,
                },
            ],
        });
    });

    it("returns recent orders and the oldest pending orders with numeric totals", async () => {
        prismaMock.order.findMany
            .mockResolvedValueOnce([
                {
                    id: "recent-1",
                    number: 1001,
                    total: "42.75",
                    status: "PENDING",
                    createdAt: new Date("2026-12-18T01:00:00.000Z"),
                },
            ])
            .mockResolvedValueOnce([
                {
                    id: "pending-oldest",
                    number: 998,
                    total: "15.50",
                    createdAt: new Date("2026-12-16T01:00:00.000Z"),
                },
            ]);

        const response = await getRecentOrders();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            recentOrders: [
                {
                    id: "recent-1",
                    number: 1001,
                    total: 42.75,
                    status: "PENDING",
                    createdAt: "2026-12-18T01:00:00.000Z",
                },
            ],
            pendingOrders: [
                {
                    id: "pending-oldest",
                    number: 998,
                    total: 15.5,
                    createdAt: "2026-12-16T01:00:00.000Z",
                },
            ],
        });
        expect(prismaMock.order.findMany).toHaveBeenNthCalledWith(
            2,
            expect.objectContaining({
                where: { status: "PENDING" },
                orderBy: [{ createdAt: "asc" }, { id: "asc" }],
                take: 5,
            }),
        );
    });

    it("returns inventory-attention products as an array", async () => {
        const items = [
            { id: "product-1", name: "Daily Pack", stocks: 1, lowStockAt: 3 },
        ];
        prismaMock.product.findMany.mockResolvedValue(items);

        const response = await getInventoryAttention();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual(items);
    });

    it("returns recent stock activity as an array", async () => {
        const movements = [
            { id: "movement-1", type: "RESTOCK", delta: 5, stockAfter: 10 },
        ];
        prismaMock.stockMovement.findMany.mockResolvedValue(movements);

        const response = await getRecentStockActivity();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual(movements);
    });

    it.each(dashboardRoutes)(
        "returns a 500 message envelope when %s fails",
        async (_name, handler) => {
            prismaMock.product.count.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.category.count.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.order.groupBy.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.order.findMany.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.orderItem.groupBy.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.product.findMany.mockRejectedValue(
                new Error("db unavailable"),
            );
            prismaMock.stockMovement.findMany.mockRejectedValue(
                new Error("db unavailable"),
            );

            const response = await handler();

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Something went wrong",
            });
        },
    );
});
