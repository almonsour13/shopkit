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

// CHANGED: describe block rewritten. Creating an order no longer moves stock;
// stock is deducted when an admin approves the order.
describe("POST /api/order", () => {
    const setup = (stocks: number) => {
        const transaction = {
            product: {
                findMany: vi.fn().mockResolvedValue([product("p1", stocks)]),
                updateMany: vi.fn(),
            },
            order: {
                create: vi.fn().mockResolvedValue({
                    id: "order-1",
                    number: 42,
                    status: "PENDING",
                    total: "20.00",
                    items: [],
                }),
            },
            stockMovement: { create: vi.fn() },
        };
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );
        return transaction;
    };

    it("creates a pending order without moving stock", async () => {
        const transaction = setup(4);

        const response = await createOrder(
            request([{ id: "p1", quantity: 2 }]),
        );

        expect(response.status).toBe(201);
        expect(transaction.order.create).toHaveBeenCalled();
        expect(transaction.product.updateMany).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("rejects a quantity above the available stock", async () => {
        const transaction = setup(1);

        const response = await createOrder(
            request([{ id: "p1", quantity: 2 }]),
        );

        expect(response.status).toBe(409);
        expect(transaction.order.create).not.toHaveBeenCalled();
    });
});
