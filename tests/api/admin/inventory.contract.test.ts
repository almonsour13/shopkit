import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        product: {
            count: vi.fn(),
            fields: { lowStockAt: "LOW_STOCK_AT_FIELD" },
            findFirst: vi.fn(),
            findMany: vi.fn(),
            findUnique: vi.fn(),
            updateMany: vi.fn(),
        },
        stockMovement: { count: vi.fn(), findMany: vi.fn(), groupBy: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { GET as getInventory } from "@/app/api/admin/inventory/route";
import { GET as getInventorySummary } from "@/app/api/admin/inventory/summary/route";
import { PATCH as addProductStock } from "@/app/api/admin/products/[id]/stock/route";
import { GET as getStockMovements } from "@/app/api/admin/stock-movements/route";

const request = (url: string, init?: ConstructorParameters<typeof NextRequest>[1]) =>
    new NextRequest(`http://localhost${url}`, init);
const admin = { id: "admin-1", name: "Store Admin", username: "admin" };

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: admin });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("admin inventory API response contracts", () => {
    describe("GET /api/admin/inventory", () => {
        it("returns 401 with a no-store response when unauthenticated", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await getInventory(request("/api/admin/inventory"));

            expect(response.status).toBe(401);
            expect(response.headers.get("cache-control")).toBe("private, no-store");
            await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
        });

        it("returns filtered inventory, pagination metadata, and stock summary", async () => {
            const row = { id: "product-1", name: "Daily Pack", stocks: 2, lowStockAt: 3 };
            prismaMock.product.findMany.mockResolvedValue([row]);
            prismaMock.product.count
                .mockResolvedValueOnce(1)
                .mockResolvedValueOnce(12)
                .mockResolvedValueOnce(2)
                .mockResolvedValueOnce(5);

            const response = await getInventory(
                request("/api/admin/inventory?filter=low&page=2&pageSize=5"),
            );

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                data: [row],
                meta: { page: 2, pageSize: 5, total: 1, totalPages: 1 },
                summary: { total: 12, attention: 5, out: 2, low: 3 },
            });
            expect(prismaMock.product.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ skip: 5, take: 5 }),
            );
        });

        it("rejects unsupported filters with a message envelope", async () => {
            const response = await getInventory(
                request("/api/admin/inventory?filter=unknown"),
            );

            expect(response.status).toBe(400);
            await expect(response.json()).resolves.toEqual({
                message: expect.any(String),
            });
            expect(prismaMock.product.findMany).not.toHaveBeenCalled();
        });
    });

    describe("GET /api/admin/inventory/summary", () => {
        it("returns aggregate counts in the data envelope", async () => {
            prismaMock.product.count
                .mockResolvedValueOnce(12)
                .mockResolvedValueOnce(2)
                .mockResolvedValueOnce(5);

            const response = await getInventorySummary();

            expect(response.status).toBe(200);
            expect(response.headers.get("cache-control")).toBe("private, no-store");
            await expect(response.json()).resolves.toEqual({
                data: { total: 12, attention: 5, out: 2, low: 3 },
            });
        });

        it("returns 401 when unauthenticated", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await getInventorySummary();

            expect(response.status).toBe(401);
            await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
        });

        it("returns an error envelope when aggregation fails", async () => {
            prismaMock.product.count.mockRejectedValue(new Error("db unavailable"));

            const response = await getInventorySummary();

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Something went wrong",
            });
        });
    });

    describe("GET /api/admin/stock-movements", () => {
        it("paginates movement rows, nulls deleted product slugs, and returns type counts", async () => {
            prismaMock.stockMovement.findMany.mockResolvedValue([
                {
                    id: "movement-1",
                    type: "RESTOCK",
                    delta: 5,
                    stockAfter: 10,
                    note: "Restock",
                    createdAt: "2026-12-15T12:00:00.000Z",
                    product: {
                        name: "Daily Pack",
                        slug: "daily-pack",
                        sku: "SKU-1",
                        deletedAt: "2026-12-14T12:00:00.000Z",
                    },
                    order: { number: 104 },
                    createdBy: { name: "Store Admin" },
                },
            ]);
            prismaMock.stockMovement.count.mockResolvedValue(3);
            prismaMock.stockMovement.groupBy.mockResolvedValue([
                { type: "RESTOCK", _count: { _all: 2 } },
                { type: "SALE", _count: { _all: 1 } },
            ]);

            const response = await getStockMovements(
                request("/api/admin/stock-movements?page=2&pageSize=2&type=RESTOCK"),
            );

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                data: [
                    {
                        id: "movement-1",
                        type: "RESTOCK",
                        delta: 5,
                        stockAfter: 10,
                        note: "Restock",
                        createdAt: "2026-12-15T12:00:00.000Z",
                        product: { name: "Daily Pack", sku: "SKU-1", slug: null },
                        order: { number: 104 },
                        createdBy: { name: "Store Admin" },
                    },
                ],
                meta: { page: 2, pageSize: 2, total: 3, totalPages: 2 },
                summary: {
                    total: 3,
                    RESTOCK: 2,
                    SALE: 1,
                    ADJUSTMENT: 0,
                    RETURN: 0,
                },
            });
        });

        it("rejects unsupported movement types", async () => {
            const response = await getStockMovements(
                request("/api/admin/stock-movements?type=UNKNOWN"),
            );

            expect(response.status).toBe(400);
            await expect(response.json()).resolves.toEqual({ message: expect.any(String) });
        });

        it("returns a message envelope when loading movements fails", async () => {
            prismaMock.stockMovement.findMany.mockRejectedValue(new Error("db unavailable"));

            const response = await getStockMovements(
                request("/api/admin/stock-movements"),
            );

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Something went wrong",
            });
        });
    });

    describe("PATCH /api/admin/products/[id]/stock", () => {
        it("rejects non-positive stock amounts with a 400 message", async () => {
            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ amount: 0, note: "Supplier delivery" }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(400);
            await expect(response.json()).resolves.toEqual({
                message: expect.any(String),
            });
        });

        it("adds stock transactionally and returns the updated stock count", async () => {
            prismaMock.product.findFirst.mockResolvedValue({ id: "product-1", stocks: 4 });
            const transaction = {
                product: {
                    updateMany: vi.fn().mockResolvedValue({ count: 1 }),
                    findUnique: vi.fn().mockResolvedValue({ stocks: 11 }),
                },
                stockMovement: { create: vi.fn().mockResolvedValue(undefined) },
                auditLog: { create: vi.fn().mockResolvedValue(undefined) },
            };
            prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ amount: 3, note: "Supplier delivery" }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(200);
            expect(response.headers.get("cache-control")).toBe("private, no-store");
            await expect(response.json()).resolves.toEqual({ stocks: 11 });
            expect(transaction.product.updateMany).toHaveBeenCalledWith({
                where: { id: "product-1", deletedAt: null },
                data: { stocks: { increment: 3 } },
            });
            expect(transaction.product.findUnique).toHaveBeenCalledWith({
                where: { id: "product-1" },
                select: { stocks: true },
            });
            expect(transaction.stockMovement.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    productId: "product-1",
                    type: "RESTOCK",
                    delta: 3,
                    stockAfter: 11,
                    createdById: admin.id,
                    note: "Supplier delivery",
                }),
            });
        });

        it("preserves both increments and movement balances for concurrent restocks", async () => {
            let stocks = 4;
            let transactionTail = Promise.resolve();
            const movements: number[] = [];
            prismaMock.product.findFirst.mockResolvedValue({
                id: "product-1",
                stocks: 4,
            });
            prismaMock.$transaction.mockImplementation(async (callback) => {
                const previous = transactionTail;
                let release!: () => void;
                transactionTail = new Promise((resolve) => {
                    release = resolve;
                });
                await previous;

                const transaction = {
                    product: {
                        updateMany: vi.fn(async ({ data }) => {
                            stocks += data.stocks.increment;
                            return { count: 1 };
                        }),
                        findUnique: vi.fn(async () => ({ stocks })),
                    },
                    stockMovement: {
                        create: vi.fn(async ({ data }) => {
                            movements.push(data.stockAfter);
                        }),
                    },
                    auditLog: { create: vi.fn().mockResolvedValue(undefined) },
                };

                try {
                    return await callback(transaction);
                } finally {
                    release();
                }
            });

            const restock = () =>
                addProductStock(
                    request("/api/admin/products/product-1/stock", {
                        method: "PATCH",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ amount: 3, note: "Supplier delivery" }),
                    }),
                    { params: Promise.resolve({ id: "product-1" }) },
                );

            const responses = await Promise.all([restock(), restock()]);
            const balances = await Promise.all(
                responses.map(async (response) => (await response.json()).stocks),
            );

            expect(responses.map((response) => response.status)).toEqual([200, 200]);
            expect(balances).toEqual([7, 10]);
            expect(stocks).toBe(10);
            expect(movements).toEqual([7, 10]);
        });


        it("records a physical count variance with its reason and admin attribution", async () => {
            prismaMock.product.findFirst.mockResolvedValue({ id: "product-1", stocks: 4 });
            const transaction = {
                product: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
                stockMovement: { create: vi.fn().mockResolvedValue(undefined) },
                auditLog: { create: vi.fn().mockResolvedValue(undefined) },
            };
            prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        countedStock: 2,
                        expectedStock: 4,
                        note: "Two units damaged",
                    }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(200);
            expect(transaction.stockMovement.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    type: "ADJUSTMENT",
                    delta: -2,
                    stockAfter: 2,
                    note: "Two units damaged",
                    createdById: admin.id,
                }),
            });
        });

        it("rejects stock adjustments without a reason", async () => {
            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ amount: 2 }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(400);
            expect(prismaMock.$transaction).not.toHaveBeenCalled();
        });

        it("returns 404 when the product does not exist", async () => {
            prismaMock.product.findFirst.mockResolvedValue(null);

            const response = await addProductStock(
                request("/api/admin/products/missing/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ amount: 3, note: "Supplier delivery" }),
                }),
                { params: Promise.resolve({ id: "missing" }) },
            );

            expect(response.status).toBe(404);
            await expect(response.json()).resolves.toEqual({ message: "Product not found" });
        });
    });
});
