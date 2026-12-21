import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        $transaction: vi.fn(),
        order: {
            findFirst: vi.fn().mockResolvedValue({
                createdById: "admin-1",
                reviewedById: "admin-1",
            }),
        },
    },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { POST } from "@/app/api/admin/sales/[number]/actions/route";

const makeRequest = (body: unknown) =>
    new Request("http://localhost/api/admin/sales/204/actions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });

function makeTransaction({
    returned = false,
    items = [
        {
            productId: "product-1" as string | null,
            variantId: "variant-1" as string | null,
            variantLabel: "Default" as string | null,
            productName: "Desk Lamp",
            quantity: 2,
        },
    ],
}: {
    returned?: boolean;
    items?: Array<{
        productId: string | null;
        variantId?: string | null;
        variantLabel?: string | null;
        productName: string;
        quantity: number;
    }>;
} = {}) {
    return {
        $queryRaw: vi.fn().mockResolvedValue([{ id: "order-1" }]),
        order: {
            findUnique: vi.fn().mockResolvedValue({
                id: "order-1",
                status: "COMPLETED",
                source: "WALK_IN",
                items,
            }),
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        },
        stockMovement: {
            findFirst: vi
                .fn()
                .mockResolvedValue(returned ? { id: "return-1" } : null),
            create: vi.fn().mockResolvedValue({}),
        },
        productVariant: {
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
            findUnique: vi.fn().mockResolvedValue({ stocks: 12 }),
        },
        auditLog: { create: vi.fn().mockResolvedValue({}) },
    };
}

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", name: "Admin", username: "admin", dataScopes: { sales: "ALL" as const } } });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("POST /api/admin/sales/:number/actions", () => {
    it("voids a completed POS sale, restores stock, and records an adjustment", async () => {
        const tx = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(tx));

        const response = await POST(makeRequest({ action: "VOID", reason: "Duplicate transaction" }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            number: 204,
            action: "VOID",
            status: "VOIDED", // was CANCELLED
        });
        expect(tx.productVariant.updateMany).toHaveBeenCalledWith({
            where: { id: "variant-1" },
            data: { stocks: { increment: 2 } },
        });
        expect(tx.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                variantId: "variant-1",
                type: "ADJUSTMENT",
                delta: 2,
                stockAfter: 12,
                note: "Voided sale #204: Duplicate transaction",
                orderId: "order-1",
                createdById: "admin-1",
            }),
        });
        expect(tx.order.updateMany).toHaveBeenCalledWith({
            where: { id: "order-1", status: "COMPLETED" },
            // void sets VOIDED + audit fields
            data: {
                status: "VOIDED",
                voidedAt: expect.any(Date),
                voidedById: expect.any(String),
                voidReason: "Duplicate transaction",
            },
        });
    });


    it("rejects a void without a reason before changing inventory", async () => {
        const response = await POST(makeRequest({ action: "VOID", reason: "   " }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(400);
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("explains what is missing when the reason is left out entirely", async () => {
        const response = await POST(makeRequest({ action: "VOID" }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual(
            expect.objectContaining({
                message: expect.stringContaining("Enter a reason for voiding this sale"),
            }),
        );
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("records a whole-sale return as a separate movement without voiding the sale", async () => {
        const tx = makeTransaction();
        prismaMock.$transaction.mockImplementation((callback) => callback(tx));

        const response = await POST(makeRequest({ action: "RETURN" }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(200);
        expect(tx.stockMovement.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                type: "RETURN",
                delta: 2,
                note: "Returned sale #204",
                orderId: "order-1",
            }),
        });
        expect(tx.order.updateMany).toHaveBeenCalledWith({
            where: { id: "order-1", returnedAt: null },
            data: { returnedAt: expect.any(Date) },
        });
    });

    it("rejects a second return without restoring inventory again", async () => {
        const tx = makeTransaction({ returned: true });
        prismaMock.$transaction.mockImplementation((callback) => callback(tx));

        const response = await POST(makeRequest({ action: "RETURN" }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(409);
        expect(tx.productVariant.updateMany).not.toHaveBeenCalled();
        expect(tx.stockMovement.create).not.toHaveBeenCalled();
    });

    it("fails closed when an item has no product to restore", async () => {
        const tx = makeTransaction({
            items: [
                { productId: null, variantId: null, productName: "Removed item", quantity: 1 },
            ],
        });
        prismaMock.$transaction.mockImplementation((callback) => callback(tx));

        const response = await POST(makeRequest({ action: "VOID", reason: "Incorrect sale" }), {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(409);
        expect(tx.productVariant.updateMany).not.toHaveBeenCalled();
        expect(tx.stockMovement.create).not.toHaveBeenCalled();
    });

    it("rejects requests without an admin session before parsing the body", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });
        const request = new Request(
            "http://localhost/api/admin/sales/204/actions",
            {
                method: "POST",
                body: "not json",
            },
        );

        const response = await POST(request, {
            params: Promise.resolve({ number: "204" }),
        });

        expect(response.status).toBe(401);
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
});
