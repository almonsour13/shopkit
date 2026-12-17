import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        $transaction: vi.fn(),
    },
}));

vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { POST as createOrder } from "@/app/api/order/route";

const request = (body: unknown) =>
    new Request("http://localhost/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });

const product = (id: string, stocks: number) => ({
    id,
    sku: `SKU-${id}`,
    name: `Product ${id}`,
    price: "10.00",
    costPrice: { toFixed: () => "4.00" },
    stocks,
});

const createdOrder = {
    id: "order-1",
    number: 42,
    status: "PENDING",
    total: "20.00",
    items: [
        {
            id: "item-1",
            productId: "p1",
            productName: "Product p1",
            productSku: "SKU-p1",
            unitPrice: "10.00",
            unitCost: "4.00",
            quantity: 2,
            lineTotal: "20.00",
        },
    ],
};

beforeEach(() => {
    vi.clearAllMocks();
});

describe("POST /api/order", () => {
    const setup = ({
        products = [product("p1", 4)],
        order = createdOrder,
    }: {
        products?: ReturnType<typeof product>[];
        order?: typeof createdOrder;
    } = {}) => {
        const transaction = {
            product: {
                findMany: vi.fn().mockResolvedValue(products),
            },
            order: {
                create: vi.fn().mockResolvedValue(order),
            },
        };
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );
        return transaction;
    };

    it("creates a pending order using current product and cost snapshots", async () => {
        const transaction = setup();

        const response = await createOrder(
            request({ items: [{ id: "p1", quantity: 2 }] }),
        );

        expect(response.status).toBe(201);
        expect(transaction.product.findMany).toHaveBeenCalledWith({
            where: {
                id: { in: ["p1"] },
                status: "ACTIVE",
                deletedAt: null,
            },
            select: {
                id: true,
                sku: true,
                name: true,
                price: true,
                costPrice: true,
                stocks: true,
            },
        });
        expect(transaction.order.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    total: "20.00",
                    items: {
                        create: [
                            expect.objectContaining({
                                productId: "p1",
                                productName: "Product p1",
                                productSku: "SKU-p1",
                                unitPrice: "10.00",
                                unitCost: "4.00",
                                quantity: 2,
                                lineTotal: "20.00",
                            }),
                        ],
                    },
                }),
                include: { items: true },
            }),
        );

        const payload = await response.json();
        expect(payload).toEqual({
            id: "order-1",
            reference: "42",
            status: "PENDING",
            total: 20,
            items: [
                {
                    id: "item-1",
                    productId: "p1",
                    productName: "Product p1",
                    productSku: "SKU-p1",
                    unitPrice: 10,
                    quantity: 2,
                    lineTotal: 20,
                },
            ],
        });
        expect(payload.items[0]).not.toHaveProperty("unitCost");
    });

    it("does not reserve or deduct stock when creating a pending order", async () => {
        const transaction = setup();

        const response = await createOrder(
            request({ items: [{ id: "p1", quantity: 2 }] }),
        );

        expect(response.status).toBe(201);
        expect(transaction.product).not.toHaveProperty("updateMany");
        expect(transaction).not.toHaveProperty("stockMovement");
    });

    it("rejects malformed JSON without starting a transaction", async () => {
        const response = await createOrder(
            new Request("http://localhost/api/order", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: "{",
            }),
        );

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            message: "Invalid JSON body.",
        });
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it.each([
        ["an empty item list", { items: [] }],
        ["a zero quantity", { items: [{ id: "p1", quantity: 0 }] }],
        ["a quantity above the limit", { items: [{ id: "p1", quantity: 100 }] }],
        [
            "duplicate product IDs",
            {
                items: [
                    { id: "p1", quantity: 1 },
                    { id: "p1", quantity: 2 },
                ],
            },
        ],
    ])("rejects invalid order data: %s", async (_description, body) => {
        const response = await createOrder(request(body));

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual(
            expect.objectContaining({
                message: "Invalid order data.",
                fieldErrors: expect.any(Object),
            }),
        );
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("rejects products that are unavailable or no longer active", async () => {
        const transaction = setup({ products: [] });

        const response = await createOrder(
            request({ items: [{ id: "p1", quantity: 1 }] }),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "An item is unavailable or no longer has enough stock.",
        });
        expect(transaction.order.create).not.toHaveBeenCalled();
    });

    it("rejects a quantity above the available stock", async () => {
        const transaction = setup({
            products: [product("p1", 1)],
        });

        const response = await createOrder(
            request({ items: [{ id: "p1", quantity: 2 }] }),
        );

        expect(response.status).toBe(409);
        expect(transaction.order.create).not.toHaveBeenCalled();
    });

    it("does not create an order when any requested product is short on stock", async () => {
        const transaction = setup({
            products: [product("p1", 5), product("p2", 1)],
        });

        const response = await createOrder(
            request({
                items: [
                    { id: "p1", quantity: 1 },
                    { id: "p2", quantity: 2 },
                ],
            }),
        );

        expect(response.status).toBe(409);
        expect(transaction.order.create).not.toHaveBeenCalled();
    });

    it("returns a safe server error when order persistence fails", async () => {
        prismaMock.$transaction.mockRejectedValue(new Error("Database unavailable"));

        const response = await createOrder(
            request({ items: [{ id: "p1", quantity: 1 }] }),
        );

        expect(response.status).toBe(500);
        expect(await response.json()).toEqual({
            message: "Unable to save the order. Please try again.",
        });
    });
});
