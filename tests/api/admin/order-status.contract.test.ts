import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@/generated/prisma/client";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: { $transaction: vi.fn() },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { PATCH } from "@/app/api/admin/orders/[number]/status/route";

const ORDER_UPDATED_AT = new Date("2026-12-19T08:00:00.000Z");

const makeTransaction = ({
    status = "PENDING",
    updateCount = 1,
    insufficientStock = false,
}: {
    status?: string;
    updateCount?: number;
    insufficientStock?: boolean;
} = {}) => ({
    order: {
        findUnique: vi.fn().mockResolvedValue({
            id: "order-id-204",
            status,
            updatedAt: ORDER_UPDATED_AT,
            items: [
                {
                    productId: "product-1",
                    variantId: "variant-1",
                    variantLabel: "Default",
                    productName: "Canvas backpack",
                    quantity: 2,
                },
            ],
        }),
        updateMany: vi.fn().mockResolvedValue({ count: updateCount }),
    },
    productVariant: {
        update: insufficientStock
            ? vi.fn().mockRejectedValue(new Prisma.PrismaClientKnownRequestError("Record not found", { code: "P2025", clientVersion: "test" }))
            : vi.fn().mockResolvedValue({ stocks: 8 }),
    },
    stockMovement: { create: vi.fn().mockResolvedValue({}) },
    auditLog: { create: vi.fn().mockResolvedValue({}) },
});

const patchStatus = (status: string, extra: Record<string, unknown> = {}) =>
    PATCH(
        new Request("http://localhost/api/admin/orders/204/status", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ status, ...extra }),
        }),
        { params: Promise.resolve({ number: "204" }) },
    );

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", name: "Admin", username: "admin" } });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("PATCH /api/admin/orders/:number/status", () => {
    it("refuses to approve an order whose items were edited after they were read", async () => {
        // updateMany matches nothing because updatedAt moved on.
        const transaction = makeTransaction({ updateCount: 0 });
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("APPROVED");

        expect(response.status).toBe(409);
        expect(transaction.productVariant.update).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("links the stock movement to the approved order", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("APPROVED");

        expect(response.status).toBe(200);
        expect(transaction.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                variantId: "variant-1",
                type: "SALE",
                delta: -2,
                stockAfter: 8,
                note: "Order #204",
                orderId: "order-id-204",
                createdById: "admin-1",
            }),
        });
    });


    it("does not approve an order when inventory is insufficient", async () => {
        const transaction = makeTransaction({ insufficientStock: true });
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("APPROVED");

        expect(response.status).toBe(409);
        await expect(response.json()).resolves.toEqual({
            message: "Not enough stock for Canvas backpack",
        });
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("does not change inventory when an order is cancelled before approval", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("CANCELLED");

        expect(response.status).toBe(200);
        expect(transaction.productVariant.update).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("persists an optional rejection reason with the reviewing admin", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("REJECTED", {
            rejectionReason: "  Customer could not be reached.  ",
        });

        expect(response.status).toBe(200);
        expect(transaction.order.updateMany).toHaveBeenCalledWith({
            where: {
                id: "order-id-204",
                status: "PENDING",
                updatedAt: ORDER_UPDATED_AT,
            },
            data: expect.objectContaining({
                status: "REJECTED",
                reviewedById: "admin-1",
                rejectionReason: "Customer could not be reached.",
            }),
        });
        expect(transaction.productVariant.update).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("allows rejection without a reason", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("REJECTED");

        expect(response.status).toBe(200);
        expect(transaction.order.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: "REJECTED",
                    rejectionReason: null,
                }),
            }),
        );
    });

    it("rejects invalid status transitions without changing the order", async () => {
        const transaction = makeTransaction({ status: "COMPLETED" });
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("APPROVED");

        expect(response.status).toBe(409);
        expect(transaction.order.updateMany).not.toHaveBeenCalled();
        expect(transaction.productVariant.update).not.toHaveBeenCalled();
    });

    it("returns a conflict if another admin changed the order first", async () => {
        const transaction = makeTransaction({ updateCount: 0 });
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("APPROVED");

        expect(response.status).toBe(409);
        expect(transaction.productVariant.update).not.toHaveBeenCalled();
        expect(transaction.stockMovement.create).not.toHaveBeenCalled();
    });

    it("rejects a rejection reason longer than 300 characters", async () => {
        const transaction = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(transaction));

        const response = await patchStatus("REJECTED", {
            rejectionReason: "x".repeat(301),
        });

        expect(response.status).toBe(400);
        expect(transaction.order.updateMany).not.toHaveBeenCalled();
    });
});
