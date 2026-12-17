import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requireAdmin: vi.fn() },
    prismaMock: { $transaction: vi.fn() },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { PATCH } from "@/app/api/admin/orders/[number]/status/route";

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requireAdmin.mockResolvedValue({ id: "admin-1", name: "Admin" });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("PATCH /api/admin/orders/:number/status", () => {
    it("links the sale stock movement to the approved order", async () => {
        const transaction = {
            order: {
                findUnique: vi.fn().mockResolvedValue({
                    id: "order-id-204",
                    status: "PENDING",
                    items: [
                        {
                            productId: "product-1",
                            productName: "Fishing rod",
                            quantity: 2,
                        },
                    ],
                }),
                updateMany: vi.fn().mockResolvedValue({ count: 1 }),
            },
            product: {
                update: vi.fn().mockResolvedValue({ stocks: 8 }),
            },
            stockMovement: { create: vi.fn().mockResolvedValue({}) },
        };
        prismaMock.$transaction.mockImplementation((callback) =>
            callback(transaction),
        );

        const response = await PATCH(
            new Request("http://localhost/api/admin/orders/204/status", {
                method: "PATCH",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ status: "APPROVED" }),
            }),
            { params: Promise.resolve({ number: "204" }) },
        );

        expect(response.status).toBe(200);
        expect(transaction.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                productId: "product-1",
                type: "SALE",
                delta: -2,
                stockAfter: 8,
                note: "Order #204",
                orderId: "order-id-204",
                createdById: "admin-1",
            }),
        });
    });
});
