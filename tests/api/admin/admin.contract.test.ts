import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock, productServerMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        product: { count: vi.fn(), findMany: vi.fn() },
        order: { count: vi.fn(), findMany: vi.fn() },
        orderItem: { groupBy: vi.fn() },
        $queryRaw: vi.fn(),
        $transaction: vi.fn(),
        auditLog: { create: vi.fn().mockResolvedValue({}) },
    },
    productServerMock: {
        AdminProductError: class AdminProductError extends Error {},
        adminProductMutationSchema: { safeParse: vi.fn() },
        createAdminProduct: vi.fn(),
        serializeAdminProduct: vi.fn((value: unknown) => value),
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("@/features/admin/product/server", () => productServerMock);
vi.mock("server-only", () => ({}));

import { GET as getAdminOrders } from "@/app/api/admin/orders/route";
import {
    POST as createAdminProduct,
    GET as getAdminProducts,
} from "@/app/api/admin/products/route";
import { GET as getAdminSales } from "@/app/api/admin/sales/route";

const request = (
    url: string,
    init?: ConstructorParameters<typeof NextRequest>[1],
) => new NextRequest(`http://localhost${url}`, init);
const admin = { id: "admin-1", name: "Store Admin", username: "admin", dataScopes: { sales: "ALL" as const } };

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: admin });
    prismaMock.orderItem.groupBy.mockResolvedValue([]);
    prismaMock.$queryRaw.mockResolvedValue([]);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("admin API response contracts", () => {
    describe("/api/admin/products", () => {
        it("returns 401 with a private no-store response when unauthenticated", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await getAdminProducts(
                request("/api/admin/products"),
            );

            expect(response.status).toBe(401);
            expect(response.headers.get("cache-control")).toBe(
                "private, no-store",
            );
            await expect(response.json()).resolves.toEqual({
                message: "Unauthorized",
            });
        });

        it("returns a paginated items envelope for authorized admins", async () => {
            const row = {
                id: "product-1",
                name: "Daily Pack",
                status: "DRAFT",
                costPrice: 20,
            };
            prismaMock.$transaction.mockResolvedValue([[row], 11]);
            prismaMock.$queryRaw.mockResolvedValue([
                {
                    productId: "product-1",
                    revenue: 125.5,
                    sold: 7,
                    profit: 54.5,
                },
            ]);

            const response = await getAdminProducts(
                request("/api/admin/products?page=2&limit=5"),
            );

            expect(response.status).toBe(200);
            expect(response.headers.get("cache-control")).toBe(
                "private, no-store",
            );
            await expect(response.json()).resolves.toEqual({
                items: [{ ...row, revenue: 125.5, sold: 7, profit: 54.5 }],
                meta: { page: 2, limit: 5, total: 11, totalPages: 3 },
            });
        });

        it.each([
            ["_none", { categoryId: null }],
            [
                "apparel",
                {
                    category: {
                        is: { OR: [{ id: "apparel" }, { slug: "apparel" }] },
                    },
                },
            ],
        ])("filters by category=%s", async (category, expected) => {
            prismaMock.$transaction.mockResolvedValue([[], 0]);

            await getAdminProducts(
                request(`/api/admin/products?category=${category}`),
            );

            expect(prismaMock.product.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining(expected),
                }),
            );
        });

        it("returns a message error envelope when loading fails", async () => {
            prismaMock.$transaction.mockRejectedValue(
                new Error("db unavailable"),
            );

            const response = await getAdminProducts(
                request("/api/admin/products"),
            );

            expect(response.status).toBe(500);
            expect(response.headers.get("cache-control")).toBe(
                "private, no-store",
            );
            await expect(response.json()).resolves.toEqual({
                message: "Failed to load products",
            });
        });

        it("returns the documented validation envelope for invalid product input", async () => {
            const fieldErrors = { name: ["Required"] };
            productServerMock.adminProductMutationSchema.safeParse.mockReturnValue(
                {
                    success: false,
                    error: { flatten: () => ({ fieldErrors }) },
                },
            );

            const response = await createAdminProduct(
                request("/api/admin/products", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({}),
                }),
            );

            expect(response.status).toBe(400);
            expect(response.headers.get("cache-control")).toBe(
                "private, no-store",
            );
            await expect(response.json()).resolves.toEqual({
                message: "Invalid product data",
                fieldErrors,
            });
        });

        it("returns a created product with status 201 and no-store caching", async () => {
            const input = { name: "Daily Pack", price: 42.5 };
            const created = { id: "product-1", ...input };
            productServerMock.adminProductMutationSchema.safeParse.mockReturnValue(
                {
                    success: true,
                    data: input,
                },
            );
            productServerMock.createAdminProduct.mockResolvedValue(created);

            const response = await createAdminProduct(
                request("/api/admin/products", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify(input),
                }),
            );

            expect(response.status).toBe(201);
            expect(response.headers.get("cache-control")).toBe(
                "private, no-store",
            );
            await expect(response.json()).resolves.toEqual(created);
            expect(productServerMock.createAdminProduct).toHaveBeenCalledWith(
                input,
                admin.id,
            );
        });

        it("does not expose database diagnostics on create failures", async () => {
            const input = { name: "Daily Pack", price: 42.5 };
            productServerMock.adminProductMutationSchema.safeParse.mockReturnValue(
                {
                    success: true,
                    data: input,
                },
            );
            productServerMock.createAdminProduct.mockRejectedValue(
                new Error("database connection details"),
            );

            const response = await createAdminProduct(
                request("/api/admin/products", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify(input),
                }),
            );

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Failed to create product",
            });
        });
    });

    describe("GET /api/admin/sales", () => {
        it("returns completed sales from all sources", async () => {
            prismaMock.$transaction.mockResolvedValue([
                [
                    {
                        id: "order-1",
                        number: 1042,
                        status: "COMPLETED",
                        source: "ONLINE",
                        total: "84.50",
                        createdAt: "2026-12-15T12:00:00.000Z",
                        customerName: "A. Customer",
                        items: [{ id: "item-1" }, { id: "item-2" }],
                        returnedAt: null, // sale state now comes from Order.returnedAt
                    },
                ],
                1,
            ]);

            const response = await getAdminSales(request("/api/admin/sales"));

            expect(response.status).toBe(200);
            expect(prismaMock.order.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { status: "COMPLETED" } }),
            );
            expect(prismaMock.order.count).toHaveBeenCalledWith({
                where: { status: "COMPLETED" },
            });
            await expect(response.json()).resolves.toMatchObject({
                items: [
                    {
                        number: 1042,
                        status: "COMPLETED",
                        source: "ONLINE",
                        total: 84.5,
                        itemCount: 2,
                        saleState: "COMPLETED",
                    },
                ],
                meta: { total: 1 },
            });
        });

        // New: a completed sale with returnedAt set is reported as RETURNED.
        it("marks a completed sale with returnedAt as returned", async () => {
            prismaMock.$transaction.mockResolvedValue([
                [
                    {
                        id: "order-2",
                        number: 1043,
                        status: "COMPLETED",
                        source: "WALK_IN",
                        total: "20.00",
                        createdAt: "2026-12-15T12:00:00.000Z",
                        customerName: null,
                        items: [{ id: "item-3" }],
                        returnedAt: "2026-12-16T09:00:00.000Z",
                    },
                ],
                1,
            ]);

            const response = await getAdminSales(request("/api/admin/sales"));
            const body = await response.json();

            expect(body.items[0].saleState).toBe("RETURNED");
            expect(body.items[0]).not.toHaveProperty("returnedAt");
        });
    });

    describe("GET /api/admin/orders", () => {
        it("returns 401 when unauthenticated", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await getAdminOrders(request("/api/admin/orders"));

            expect(response.status).toBe(401);
            await expect(response.json()).resolves.toEqual({
                message: "Unauthorized",
            });
        });

        it("normalizes order totals and item counts in the paginated response", async () => {
            prismaMock.$transaction.mockResolvedValue([
                [
                    {
                        id: "order-1",
                        number: 1042,
                        status: "PENDING",
                        source: "ONLINE",
                        total: "84.50",
                        createdAt: "2026-12-15T12:00:00.000Z",
                        reviewedAt: null,
                        reviewedBy: null,
                        returnedAt: null,
                        _count: { items: 2 },
                    },
                ],
                6,
            ]);

            const response = await getAdminOrders(
                request("/api/admin/orders?page=2&limit=2"),
            );

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                items: [
                    {
                        id: "order-1",
                        number: 1042,
                        status: "PENDING",
                        source: "ONLINE",
                        total: 84.5,
                        createdAt: "2026-12-15T12:00:00.000Z",
                        reviewedAt: null,
                        reviewedBy: null,
                        returnedAt: null,
                        itemCount: 2,
                    },
                ],
                meta: { page: 2, limit: 2, total: 6, totalPages: 3 },
            });
        });

        it("returns a message error envelope when loading fails", async () => {
            prismaMock.$transaction.mockRejectedValue(
                new Error("db unavailable"),
            );

            const response = await getAdminOrders(request("/api/admin/orders"));

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Failed to load orders",
            });
        });
    });
});
