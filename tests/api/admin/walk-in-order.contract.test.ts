import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        product: { findUnique: vi.fn(), updateMany: vi.fn() },
        order: { create: vi.fn() },
        stockMovement: { create: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { POST } from "@/app/api/admin/orders/route";

const makeRequest = (body: unknown) =>
    new Request("http://localhost/api/admin/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", name: "Admin" } });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("POST /api/admin/orders walk-in sale", () => {
    it("rejects unauthenticated requests before reading the request body", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });
        const request = new Request("http://localhost/api/admin/orders", {
            method: "POST",
            body: "not json",
        });

        const response = await POST(request);

        expect(response.status).toBe(401);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
    });

    it("creates a completed walk-in order and records the atomic stock movement", async () => {
        const product = {
            id: "product-1",
            name: "Fishing rod",
            sku: "ROD-1",
            price: { toNumber: () => 125.5 },
            costPrice: { toFixed: () => "80.00" },
            stocks: 4,
            status: "ACTIVE",
            deletedAt: null,
        };
        const transaction = {
            product: {
                findUnique: vi.fn()
                    .mockResolvedValueOnce(product)
                    .mockResolvedValueOnce({ stocks: 2 }),
                updateMany: vi.fn().mockResolvedValue({ count: 1 }),
            },
            order: {
                create: vi.fn().mockResolvedValue({
                    id: "order-1",
                    number: 204,
                    total: { toNumber: () => 251 },
                    status: "COMPLETED",
                    source: "WALK_IN",
                }),
            },
            stockMovement: { create: vi.fn().mockResolvedValue({}) },
        };
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await POST(makeRequest({
            items: [{ id: "product-1", quantity: 2 }],
            customerName: "Walk-in customer",
            note: "Paid at counter",
        }));

        expect(response.status).toBe(201);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        await expect(response.json()).resolves.toEqual({
            id: "order-1",
            number: 204,
            total: 251,
            status: "COMPLETED",
            source: "WALK_IN",
        });
        expect(transaction.order.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                source: "WALK_IN",
                status: "COMPLETED",
                total: "251.00",
                customerName: "Walk-in customer",
                note: "Paid at counter",
                reviewedById: "admin-1",
                reviewedAt: expect.any(Date),
                completedAt: expect.any(Date),
                items: { create: [expect.objectContaining({ unitPrice: "125.50", unitCost: "80.00", quantity: 2 })] },
            }),
        }));
        expect(transaction.product.updateMany).toHaveBeenCalledWith({
            where: { id: "product-1", status: "ACTIVE", deletedAt: null, stocks: { gte: 2 } },
            data: { stocks: { decrement: 2 } },
        });
        expect(transaction.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                productId: "product-1",
                type: "SALE",
                delta: -2,
                stockAfter: 2,
                orderId: "order-1",
                createdById: "admin-1",
            }),
        });
    });

    it("rolls back the transaction when a conditional decrement loses a stock race", async () => {
        let rolledBack = false;
        const product = (id: string) => ({
            id,
            name: `Product ${id}`,
            sku: `SKU-${id}`,
            price: { toNumber: () => 10 },
            costPrice: { toFixed: () => "5.00" },
            stocks: 3,
            status: "ACTIVE",
            deletedAt: null,
        });
        const transaction = {
            product: {
                findUnique: vi.fn()
                    .mockResolvedValueOnce(product("product-1"))
                    .mockResolvedValueOnce({ stocks: 2 })
                    .mockResolvedValueOnce(product("product-2")),
                updateMany: vi.fn()
                    .mockResolvedValueOnce({ count: 1 })
                    .mockResolvedValueOnce({ count: 0 }),
            },
            order: { create: vi.fn() },
            stockMovement: { create: vi.fn() },
        };
        prismaMock.$transaction.mockImplementation(async (callback) => {
            try {
                return await callback(transaction);
            } catch (error) {
                rolledBack = true;
                throw error;
            }
        });

        const response = await POST(makeRequest({
            items: [
                { id: "product-1", quantity: 1 },
                { id: "product-2", quantity: 2 },
            ],
        }));

        expect(response.status).toBe(409);
        expect(rolledBack).toBe(true);
        expect(transaction.order.create).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
        await expect(response.json()).resolves.toEqual({ message: "Not enough stock for Product product-2" });
    });

    it("returns the product-specific conflict when stock is insufficient", async () => {
        prismaMock.$transaction.mockImplementation((callback) => callback({
            product: {
                findUnique: vi.fn().mockResolvedValue({
                    id: "product-1",
                    name: "Fishing rod",
                    status: "ACTIVE",
                    deletedAt: null,
                    stocks: 1,
                }),
                updateMany: vi.fn(),
            },
        }));

        const response = await POST(makeRequest({ items: [{ id: "product-1", quantity: 2 }] }));

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toEqual({ message: "Not enough stock for Fishing rod" });
    });
});
