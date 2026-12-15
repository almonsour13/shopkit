import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        product: { findMany: vi.fn() },
        order: { create: vi.fn() },
        stockMovement: { create: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("@/shared/lib/prisma", () => ({ prisma: prismaMock }));

import { POST as createOrder } from "@/app/api/order/route";

const request = (items: Array<{ id: string; quantity: number }>) =>
    new Request("http://localhost/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items }),
    });

const product = (id: string, stocks: number) => ({
    id,
    sku: `SKU-${id}`,
    name: `Product ${id}`,
    price: "10.00",
    stocks,
});

beforeEach(() => {
    vi.clearAllMocks();
});

describe("POST /api/order stock transactions", () => {
    it("returns the order after recording each stock decrement", async () => {
        prismaMock.product.findMany.mockResolvedValue([product("p1", 4)]);
        const order = {
            id: "order-1",
            number: 42,
            status: "PENDING",
            total: "10.00",
            items: [{ id: "item-1", unitPrice: "10.00", lineTotal: "10.00" }],
        };
        prismaMock.order.create.mockResolvedValue(order);
        const transaction = {
            product: {
                findMany: vi.fn().mockResolvedValue([product("p1", 4)]),
                updateMany: vi.fn().mockResolvedValue({ count: 1 }),
                findUnique: vi.fn().mockResolvedValue({ stocks: 2 }),
            },
            order: { create: prismaMock.order.create },
            stockMovement: { create: vi.fn().mockResolvedValue(undefined) },
        };
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await createOrder(request([{ id: "p1", quantity: 2 }]));

        expect(response.status).toBe(201);
        expect(transaction.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                productId: "p1",
                type: "SALE",
                delta: -2,
                stockAfter: 2,
                note: "Order #42",
            }),
        });
    });

    it("aborts the transaction when a later item cannot be decremented", async () => {
        prismaMock.product.findMany.mockResolvedValue([
            product("p1", 4),
            product("p2", 2),
        ]);
        prismaMock.order.create.mockResolvedValue({ number: 43 });
        let rolledBack = false;
        const transaction = {
            product: {
                findMany: vi.fn().mockResolvedValue([
                    product("p1", 4),
                    product("p2", 2),
                ]),
                updateMany: vi
                    .fn()
                    .mockResolvedValueOnce({ count: 1 })
                    .mockResolvedValueOnce({ count: 0 }),
                findUnique: vi.fn().mockResolvedValue({ stocks: 3 }),
            },
            order: { create: prismaMock.order.create },
            stockMovement: { create: vi.fn().mockResolvedValue(undefined) },
        };
        prismaMock.$transaction.mockImplementation(async (callback) => {
            try {
                return await callback(transaction);
            } catch (error) {
                rolledBack = true;
                throw error;
            }
        });

        const response = await createOrder(
            request([
                { id: "p1", quantity: 1 },
                { id: "p2", quantity: 2 },
            ]),
        );

        expect(response.status).toBe(409);
        expect(rolledBack).toBe(true);
        expect(transaction.product.updateMany).toHaveBeenCalledTimes(2);
    });
});
