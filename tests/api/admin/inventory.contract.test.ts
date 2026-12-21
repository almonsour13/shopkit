import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock, auditMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    auditMock: { recordAudit: vi.fn() },
    prismaMock: {
        product: {
            count: vi.fn(),
            fields: { lowStockAt: "PRODUCT_LOW_STOCK_AT" },
            findFirst: vi.fn(),
            findMany: vi.fn(),
            findUnique: vi.fn(),
            updateMany: vi.fn(),
        },
        productVariant: {
            count: vi.fn(),
            fields: { lowStockAt: "VARIANT_LOW_STOCK_AT" },
            findMany: vi.fn(),
            findUnique: vi.fn(),
            updateMany: vi.fn(),
        },
        stockMovement: { count: vi.fn(), findMany: vi.fn(), groupBy: vi.fn(), create: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/features/admin/audit-log/server", () => auditMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { GET as getInventory } from "@/app/api/admin/inventory/route";
import { GET as getInventorySummary } from "@/app/api/admin/inventory/summary/route";
import { PATCH as addProductStock } from "@/app/api/admin/products/[id]/stock/route";
import { GET as getStockMovements } from "@/app/api/admin/stock-movements/route";

const request = (url: string, init?: ConstructorParameters<typeof NextRequest>[1]) =>
    new NextRequest(`http://localhost${url}`, init);
const admin = { id: "admin-1", name: "Store Admin", username: "admin" };

const variantRow = {
    id: "variant-1",
    productId: "product-1",
    sku: "DAILY-M",
    label: "Medium",
    options: { Size: "Medium" },
    stocks: 2,
    lowStockAt: 3,
    isActive: true,
    position: 0,
    product: {
        slug: "daily-pack",
        name: "Daily Pack",
        status: "ACTIVE",
        category: { name: "Bags" },
        images: [{ url: "/pack.png" }],
    },
};

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("admin inventory API response contracts", () => {
    it("returns 401 with a no-store response when unauthenticated", async () => {
        authMock.requirePermission.mockResolvedValue({
            ok: false,
            response: Response.json(
                { message: "Unauthorized" },
                { status: 401, headers: { "Cache-Control": "private, no-store" } },
            ),
        });

        const response = await getInventory(request("/api/admin/inventory"));

        expect(response.status).toBe(401);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
    });

    it("lists inventory rows per variant with pagination and summary", async () => {
        prismaMock.productVariant.findMany.mockResolvedValue([variantRow]);
        prismaMock.productVariant.count
            .mockResolvedValueOnce(1)
            .mockResolvedValueOnce(12)
            .mockResolvedValueOnce(2)
            .mockResolvedValueOnce(5);

        const response = await getInventory(
            request("/api/admin/inventory?filter=low&page=2&pageSize=5"),
        );

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            data: [
                {
                    id: "variant-1",
                    variantId: "variant-1",
                    productId: "product-1",
                    slug: "daily-pack",
                    name: "Daily Pack",
                    variantLabel: "Medium",
                    label: "Medium",
                    options: { Size: "Medium" },
                    sku: "DAILY-M",
                    stocks: 2,
                    lowStockAt: 3,
                    isActive: true,
                    status: "ACTIVE",
                    category: { name: "Bags" },
                    images: [{ url: "/pack.png" }],
                },
            ],
            meta: { page: 2, pageSize: 5, total: 1, totalPages: 1 },
            summary: { total: 12, attention: 5, out: 2, low: 3 },
        });
        expect(prismaMock.productVariant.findMany).toHaveBeenCalledWith(
            expect.objectContaining({ skip: 5, take: 5 }),
        );
    });

    it("rejects unsupported filters with a message envelope", async () => {
        const response = await getInventory(
            request("/api/admin/inventory?filter=unknown"),
        );

        expect(response.status).toBe(400);
        expect(prismaMock.productVariant.findMany).not.toHaveBeenCalled();
    });

    it("returns inventory summary counts for variants", async () => {
        prismaMock.productVariant.count
            .mockResolvedValueOnce(12)
            .mockResolvedValueOnce(2)
            .mockResolvedValueOnce(5);

        const response = await getInventorySummary();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            data: { total: 12, attention: 5, out: 2, low: 3 },
        });
    });

    it("lists stock movements with the affected variant", async () => {
        prismaMock.stockMovement.findMany.mockResolvedValue([
            {
                id: "movement-1",
                type: "SALE",
                delta: -1,
                stockAfter: 4,
                note: "Order #10",
                createdAt: new Date("2026-12-01T00:00:00.000Z"),
                variant: {
                    id: "variant-1",
                    label: "Medium",
                    sku: "DAILY-M",
                    product: { name: "Daily Pack", slug: "daily-pack", deletedAt: null },
                },
                order: { number: 10 },
                createdBy: { name: "Admin" },
            },
        ]);
        prismaMock.stockMovement.count.mockResolvedValue(1);
        prismaMock.stockMovement.groupBy.mockResolvedValue([
            { type: "SALE", _count: { _all: 1 } },
        ]);

        const response = await getStockMovements(
            request("/api/admin/stock-movements"),
        );
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data[0]).toEqual(
            expect.objectContaining({
                id: "movement-1",
                product: { name: "Daily Pack", sku: "DAILY-M", slug: "daily-pack" },
                variant: { id: "variant-1", label: "Medium" },
                order: { number: 10 },
            }),
        );
        expect(body.summary.SALE).toBe(1);
    });

    describe("PATCH /api/admin/products/[id]/stock", () => {
        const product = {
            id: "product-1",
            name: "Daily Pack",
            variants: [
                {
                    id: "variant-1",
                    sku: "DAILY-M",
                    label: "Medium",
                    options: { Size: "Medium" },
                    stocks: 4,
                },
            ],
        };

        it("adds stock to the selected variant and records a movement for it", async () => {
            prismaMock.product.findFirst.mockResolvedValue(product);
            const transaction = {
                productVariant: {
                    updateMany: vi.fn().mockResolvedValue({ count: 1 }),
                    findUnique: vi.fn().mockResolvedValue({ stocks: 9 }),
                },
                stockMovement: { create: vi.fn().mockResolvedValue({}) },
                auditLog: { create: vi.fn().mockResolvedValue({}) },
            };
            prismaMock.$transaction.mockImplementation((callback) =>
                callback(transaction),
            );

            const response = await addProductStock(
                request("/api/admin/products/daily-pack/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        amount: 5,
                        note: "Delivery",
                        variantId: "variant-1",
                    }),
                }),
                { params: Promise.resolve({ id: "daily-pack" }) },
            );

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                stocks: 9,
                variantId: "variant-1",
                variantLabel: "Medium",
            });
            expect(transaction.stockMovement.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    variantId: "variant-1",
                    type: "RESTOCK",
                    delta: 5,
                    stockAfter: 9,
                }),
            });
            expect(auditMock.recordAudit).toHaveBeenCalledWith(
                transaction,
                admin,
                expect.objectContaining({ action: "inventory.restocked" }),
            );
        });

        it("records a physical count variance for the variant", async () => {
            prismaMock.product.findFirst.mockResolvedValue(product);
            const transaction = {
                productVariant: {
                    updateMany: vi.fn().mockResolvedValue({ count: 1 }),
                    findUnique: vi.fn().mockResolvedValue({ stocks: 2 }),
                },
                stockMovement: { create: vi.fn().mockResolvedValue({}) },
                auditLog: { create: vi.fn().mockResolvedValue({}) },
            };
            prismaMock.$transaction.mockImplementation((callback) =>
                callback(transaction),
            );

            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        countedStock: 2,
                        expectedStock: 4,
                        note: "Recount",
                        variantId: "variant-1",
                    }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(200);
            expect(transaction.stockMovement.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    variantId: "variant-1",
                    type: "ADJUSTMENT",
                    delta: -2,
                    stockAfter: 2,
                }),
            });
        });

        it("returns 409 when a concurrent count changed the variant stock", async () => {
            prismaMock.product.findFirst.mockResolvedValue(product);
            prismaMock.$transaction.mockImplementation((callback) =>
                callback({
                    productVariant: {
                        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
                    },
                }),
            );

            const response = await addProductStock(
                request("/api/admin/products/product-1/stock", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        countedStock: 2,
                        expectedStock: 4,
                        note: "Recount",
                        variantId: "variant-1",
                    }),
                }),
                { params: Promise.resolve({ id: "product-1" }) },
            );

            expect(response.status).toBe(409);
        });
    });
});
