import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        product: { findMany: vi.fn() },
        order: { create: vi.fn() },
        stockMovement: { create: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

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

    it("rejects a competing order when stock changed after its initial read", async () => {
        let stocks = 1;
        let nextOrder = 0;
        let committedOrders = 0;
        let transactionTail = Promise.resolve();
        const movements: number[] = [];

        prismaMock.$transaction.mockImplementation(async (callback) => {
            const previous = transactionTail;
            let release!: () => void;
            transactionTail = new Promise((resolve) => {
                release = resolve;
            });
            await previous;

            const transaction = {
                product: {
                    findMany: vi.fn().mockResolvedValue([product("p1", 1)]),
                    updateMany: vi.fn(async ({ where, data }) => {
                        if (stocks < where.stocks.gte) return { count: 0 };
                        stocks -= data.stocks.decrement;
                        return { count: 1 };
                    }),
                    findUnique: vi.fn(async () => ({ stocks })),
                },
                order: {
                    create: vi.fn(async () => ({
                        id: `order-${nextOrder}`,
                        number: 50 + nextOrder++,
                        status: "PENDING",
                        total: "10.00",
                        items: [{
                            id: `item-${nextOrder}`,
                            unitPrice: "10.00",
                            lineTotal: "10.00",
                        }],
                    })),
                },
                stockMovement: {
                    create: vi.fn(async ({ data }) => {
                        movements.push(data.stockAfter);
                    }),
                },
            };

            try {
                const result = await callback(transaction);
                committedOrders += 1;
                return result;
            } finally {
                release();
            }
        });

        const responses = await Promise.all([
            createOrder(request([{ id: "p1", quantity: 1 }])),
            createOrder(request([{ id: "p1", quantity: 1 }])),
        ]);

        expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
        expect(stocks).toBe(0);
        expect(committedOrders).toBe(1);
        expect(movements).toEqual([0]);
    });
});
