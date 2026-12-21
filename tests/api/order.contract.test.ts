import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        $transaction: vi.fn(),
        order: { count: vi.fn() },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { POST as createOrder } from "@/app/api/order/route";
import {
    MAX_ONLINE_ORDERS_PER_WINDOW,
    MAX_ORDERS_PER_ADDRESS,
    resetOrderRateLimit,
} from "@/server/order-rate-limit";

// Every request comes from its own address unless a test says otherwise, so
// the per-address limit never leaks from one test into the next.
let nextAddress = 0;
const request = (body: unknown, address = `10.0.0.${++nextAddress}`) =>
    new Request("http://localhost/api/order", {
        method: "POST",
        headers: {
            "content-type": "application/json",
            "x-forwarded-for": address,
        },
        body: JSON.stringify(body),
    });

const variant = (
    id: string,
    stocks: number,
    overrides: Record<string, unknown> = {},
) => ({
    id: `${id}-v1`,
    sku: `SKU-${id}`,
    label: "Default",
    options: null,
    price: { toNumber: () => 10 },
    costPrice: { toFixed: () => "4.00" },
    stocks,
    lowStockAt: 5,
    isActive: true,
    ...overrides,
});

const product = (
    id: string,
    stocks: number,
    variants = [variant(id, stocks)],
) => ({
    id,
    name: `Product ${id}`,
    status: "ACTIVE",
    deletedAt: null,
    variants,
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
            variantId: "p1-v1",
            variantLabel: "Default",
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
    resetOrderRateLimit();
    prismaMock.order.count.mockResolvedValue(0);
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
            select: expect.objectContaining({
                id: true,
                name: true,
                status: true,
                deletedAt: true,
                variants: expect.objectContaining({
                    where: { deletedAt: null },
                }),
            }),
        });
        expect(transaction.order.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    total: "20.00",
                    items: {
                        create: [
                            expect.objectContaining({
                                productId: "p1",
                                variantId: "p1-v1",
                                variantLabel: "Default",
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
                    variantId: "p1-v1",
                    variantLabel: "Default",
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
            "duplicate product variants",
            {
                items: [
                    { id: "p1", variantId: "p1-v1", quantity: 1 },
                    { id: "p1", variantId: "p1-v1", quantity: 2 },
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

    describe("abuse protection", () => {
        const items = [{ id: "p1", quantity: 1 }];

        it("lets one visitor place a few orders, then asks them to wait", async () => {
            const transaction = setup();

            for (let attempt = 0; attempt < MAX_ORDERS_PER_ADDRESS; attempt++) {
                const allowed = await createOrder(request({ items }, "203.0.113.7"));
                expect(allowed.status).toBe(201);
            }

            const blocked = await createOrder(request({ items }, "203.0.113.7"));

            expect(blocked.status).toBe(429);
            expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
            expect(blocked.headers.get("Cache-Control")).toBe("private, no-store");
            await expect(blocked.json()).resolves.toEqual({
                message: expect.stringContaining("Please wait a few minutes"),
            });
            expect(transaction.order.create).toHaveBeenCalledTimes(
                MAX_ORDERS_PER_ADDRESS,
            );
        });

        it("does not let one visitor's limit block somebody else", async () => {
            setup();

            for (let attempt = 0; attempt < MAX_ORDERS_PER_ADDRESS + 1; attempt++) {
                await createOrder(request({ items }, "203.0.113.7"));
            }

            const other = await createOrder(request({ items }, "198.51.100.9"));
            expect(other.status).toBe(201);
        });

        it("stops a flood from many addresses using the database count", async () => {
            const transaction = setup();
            prismaMock.order.count.mockResolvedValue(MAX_ONLINE_ORDERS_PER_WINDOW);

            const response = await createOrder(request({ items }));

            expect(response.status).toBe(429);
            expect(prismaMock.order.count).toHaveBeenCalledWith({
                where: {
                    source: "ONLINE",
                    createdAt: { gte: expect.any(Date) },
                },
            });
            expect(prismaMock.$transaction).not.toHaveBeenCalled();
            expect(transaction.order.create).not.toHaveBeenCalled();
        });

        it("does not count requests that are rejected as invalid", async () => {
            setup();

            for (let attempt = 0; attempt < MAX_ORDERS_PER_ADDRESS + 2; attempt++) {
                const invalid = await createOrder(request({ items: [] }, "203.0.113.7"));
                expect(invalid.status).toBe(400);
            }

            const valid = await createOrder(request({ items }, "203.0.113.7"));
            expect(valid.status).toBe(201);
        });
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
