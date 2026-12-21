import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        $transaction: vi.fn(),
        order: { findUnique: vi.fn() },
        auditLog: { create: vi.fn().mockResolvedValue({}) },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { PATCH } from "@/app/api/admin/orders/[number]/route";

const UPDATED_AT = "2026-01-01T00:00:00.000Z";

const makeTransaction = ({
    status = "PENDING",
    updatedAt = new Date(UPDATED_AT),
    updateCount = 1,
    stocks = 5,
}: {
    status?: string;
    updatedAt?: Date;
    updateCount?: number;
    stocks?: number;
} = {}) => ({
    order: {
        findUnique: vi.fn().mockResolvedValue({
            id: "order-id-204",
            status,
            updatedAt,
            items: [
                {
                    id: "item-1",
                    productId: "product-1",
                    variantId: "variant-1",
                    variantLabel: "Default",
                    productName: "Canvas backpack",
                    productSku: "BAG-1",
                    unitPrice: 10,
                    unitCost: 4,
                    quantity: 2,
                },
                {
                    id: "item-2",
                    productId: "product-2",
                    variantId: "variant-2",
                    variantLabel: "Default",
                    productName: "Old notebook",
                    productSku: "NOTE-1",
                    unitPrice: 5,
                    unitCost: 2,
                    quantity: 1,
                },
            ],
        }),
        updateMany: vi.fn().mockResolvedValue({ count: updateCount }),
    },
    product: {
        findMany: vi.fn().mockResolvedValue([
            {
                id: "product-1",
                name: "Canvas backpack",
                sku: "BAG-1",
                price: { toNumber: () => 12 },
                costPrice: { toFixed: () => "4.00" },
                stocks,
                status: "ACTIVE",
                deletedAt: null,
                variants: [
                    {
                        id: "variant-1",
                        sku: "BAG-1",
                        label: "Default",
                        options: null,
                        price: { toNumber: () => 12 },
                        costPrice: { toFixed: () => "4.00" },
                        stocks,
                        lowStockAt: 2,
                        isActive: true,
                    },
                ],
            },
            {
                id: "product-3",
                name: "Desk lamp",
                sku: "LAMP-1",
                price: { toNumber: () => 25 },
                costPrice: { toFixed: () => "10.00" },
                stocks: 4,
                status: "ACTIVE",
                deletedAt: null,
                variants: [
                    {
                        id: "variant-3",
                        sku: "LAMP-1",
                        label: "Default",
                        options: null,
                        price: { toNumber: () => 25 },
                        costPrice: { toFixed: () => "10.00" },
                        stocks: 4,
                        lowStockAt: 2,
                        isActive: true,
                    },
                ],
            },
        ]),
    },
    orderItem: {
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
        update: vi.fn().mockResolvedValue({}),
        createMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
});

const updatedOrderRecord = () => ({
    id: "order-id-204",
    number: 204,
    status: "PENDING",
    source: "ONLINE",
    total: 45,
    customerName: "Ana",
    customerContact: "ana@example.com",
    note: "Pickup",
    createdAt: new Date(UPDATED_AT),
    updatedAt: new Date("2026-01-01T00:01:00.000Z"),
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null,
    completedAt: null,
    cancelledAt: null,
    voidedAt: null,
    voidReason: null,
    voidedBy: null,
    returnedAt: null,
    items: [
        {
            id: "item-1",
            productId: "product-1",
            variantId: "variant-1",
            variantLabel: "Default",
            productName: "Canvas backpack",
            productSku: "BAG-1",
            unitPrice: 10,
            quantity: 2,
            lineTotal: 20,
            product: {
                id: "product-1",
                slug: "canvas-backpack",
                status: "ACTIVE",
                deletedAt: null,
                images: [],
            },
            variant: {
                id: "variant-1",
                label: "Default",
                isActive: true,
                deletedAt: null,
                stocks: 5,
                lowStockAt: 2,
                price: 10,
            },
        },
        {
            id: "item-3",
            productId: "product-3",
            variantId: "variant-3",
            variantLabel: "Default",
            productName: "Desk lamp",
            productSku: "LAMP-1",
            unitPrice: 25,
            quantity: 1,
            lineTotal: 25,
            product: {
                id: "product-3",
                slug: "desk-lamp",
                status: "ACTIVE",
                deletedAt: null,
                images: [],
            },
            variant: {
                id: "variant-3",
                label: "Default",
                isActive: true,
                deletedAt: null,
                stocks: 4,
                lowStockAt: 2,
                price: 25,
            },
        },
    ],
});

const patchOrder = (body: unknown) =>
    PATCH(
        new Request("http://localhost/api/admin/orders/204", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
        }),
        { params: Promise.resolve({ number: "204" }) },
    );

const validBody = {
    items: [
        { orderItemId: "item-1", productId: "product-1", quantity: 2 },
        { productId: "product-3", quantity: 1 },
    ],
    customerName: "Ana",
    customerContact: "ana@example.com",
    note: "Pickup",
    expectedUpdatedAt: UPDATED_AT,
};

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", name: "Admin", username: "admin" } });
    prismaMock.order.findUnique.mockResolvedValue(updatedOrderRecord());
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("PATCH /api/admin/orders/:number", () => {
    it("updates items and customer details for a pending order", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );

        const response = await patchOrder(validBody);

        expect(response.status).toBe(200);
        expect(transaction.order.updateMany).toHaveBeenCalledWith({
            where: {
                id: "order-id-204",
                status: "PENDING",
                updatedAt: new Date(UPDATED_AT),
            },
            data: {
                total: "45.00",
                customerName: "Ana",
                customerContact: "ana@example.com",
                note: "Pickup",
            },
        });
        expect(transaction.orderItem.deleteMany).toHaveBeenCalledWith({
            where: { orderId: "order-id-204", id: { in: ["item-2"] } },
        });
        expect(transaction.orderItem.update).toHaveBeenCalledWith({
            where: { id: "item-1" },
            data: { quantity: 2, lineTotal: "20.00" },
        });
        expect(transaction.orderItem.createMany).toHaveBeenCalledWith({
            data: [
                {
                    orderId: "order-id-204",
                    productId: "product-3",
                    variantId: "variant-3",
                    variantLabel: "Default",
                    productName: "Desk lamp",
                    productSku: "LAMP-1",
                    unitPrice: "25.00",
                    unitCost: "10.00",
                    quantity: 1,
                    lineTotal: "25.00",
                },
            ],
        });
    });

    it("refuses to edit an order that is no longer pending", async () => {
        const transaction = makeTransaction({ status: "APPROVED" });
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );

        const response = await patchOrder(validBody);

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toEqual({
            message: "Only pending orders can be edited.",
        });
        expect(transaction.order.updateMany).not.toHaveBeenCalled();
        expect(prismaMock.order.findUnique).not.toHaveBeenCalled();
    });

    it("refuses to increase a line beyond available stock", async () => {
        const transaction = makeTransaction({ stocks: 1 });
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );

        const response = await patchOrder({
            ...validBody,
            items: [
                { orderItemId: "item-1", productId: "product-1", quantity: 3 },
            ],
        });

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toEqual({
            message: "Not enough stock for Canvas backpack.",
        });
        expect(transaction.order.updateMany).not.toHaveBeenCalled();
    });

    it("rejects a stale edit when another admin changed the order first", async () => {
        const transaction = makeTransaction({
            updatedAt: new Date("2026-01-01T00:00:01.000Z"),
        });
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );

        const response = await patchOrder(validBody);

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toEqual({
            message:
                "This order was just changed by someone else. Refresh and try again.",
        });
        expect(transaction.order.updateMany).not.toHaveBeenCalled();
    });

    it("rejects an empty item list before opening a transaction", async () => {
        const response = await patchOrder({ ...validBody, items: [] });

        expect(response.status).toBe(400);
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
});
