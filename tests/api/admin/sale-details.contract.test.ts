import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: { order: { findFirst: vi.fn() } },
}));

vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/admin/sales/[number]/route";

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: { id: "admin-1", name: "Admin" } });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/sales/:number", () => {
    it("includes voided and legacy-cancelled sales in the detail lookup", async () => {
        prismaMock.order.findFirst.mockResolvedValue(null);

        const response = await GET(
            new Request("http://localhost/api/admin/sales/204"),
            { params: Promise.resolve({ number: "204" }) },
        );

        expect(response.status).toBe(404);
        expect(prismaMock.order.findFirst).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    number: 204,
                    status: { in: ["COMPLETED", "VOIDED", "CANCELLED"] },
                },
            }),
        );
        expect(prismaMock.order.findFirst).toHaveBeenCalledWith(
            expect.objectContaining({
                select: expect.objectContaining({
                    voidReason: true,
                    returnedAt: true, // saleState reads Order.returnedAt
                    stockMovements: expect.objectContaining({
                        where: { OR: [{ type: "RETURN" }, { type: "ADJUSTMENT" }] },
                    }),
                }),
            }),
        );
    });

    it("rejects unauthenticated requests before querying sales", async () => {
        authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

        const response = await GET(
            new Request("http://localhost/api/admin/sales/204"),
            { params: Promise.resolve({ number: "204" }) },
        );

        expect(response.status).toBe(401);
        expect(prismaMock.order.findFirst).not.toHaveBeenCalled();
    });
});
