import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        auditLog: {
            findMany: vi.fn(),
            count: vi.fn(),
        },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { GET } from "@/app/api/admin/audit-log/route";

const auditRow = (overrides: Record<string, unknown> = {}) => ({
    id: "audit-1",
    action: "user.updated",
    entityType: "User",
    entityId: "user-2",
    summary: "Updated user Maria Santos (@maria)",
    metadata: { roleFrom: "Cashier", roleTo: "Manager" },
    actorId: "admin-1",
    actorName: "Owner",
    actorUsername: "owner",
    createdAt: new Date("2026-12-20T08:30:00.000Z"),
    ...overrides,
});

const getAuditLog = (query = "") =>
    GET(new Request(`http://localhost/api/admin/audit-log${query}`));

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({
        ok: true,
        admin: { id: "admin-1", name: "Owner", username: "owner" },
    });
    prismaMock.auditLog.findMany.mockResolvedValue([auditRow()]);
    prismaMock.auditLog.count.mockResolvedValue(1);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/audit-log", () => {
    it("requires the audit.view permission", async () => {
        authMock.requirePermission.mockResolvedValue({
            ok: false,
            response: Response.json({ message: "Unauthorized" }, { status: 401 }),
        });

        const response = await getAuditLog();

        expect(response.status).toBe(401);
        expect(authMock.requirePermission).toHaveBeenCalledWith("audit.view");
        expect(prismaMock.auditLog.findMany).not.toHaveBeenCalled();
    });

    it("returns mapped entries with actor snapshots and pagination meta", async () => {
        prismaMock.auditLog.count.mockResolvedValue(23);

        const response = await getAuditLog("?page=2&pageSize=10");

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            data: [
                {
                    id: "audit-1",
                    action: "user.updated",
                    category: "access",
                    entityType: "User",
                    entityId: "user-2",
                    summary: "Updated user Maria Santos (@maria)",
                    metadata: { roleFrom: "Cashier", roleTo: "Manager" },
                    actor: {
                        id: "admin-1",
                        name: "Owner",
                        username: "owner",
                    },
                    createdAt: "2026-12-20T08:30:00.000Z",
                },
            ],
            meta: { page: 2, pageSize: 10, total: 23, totalPages: 3 },
        });
        expect(prismaMock.auditLog.findMany).toHaveBeenCalledWith(
            expect.objectContaining({ skip: 10, take: 10 }),
        );
    });

    it("filters by every action in a category and combines search and dates", async () => {
        const response = await getAuditLog(
            "?category=access&search=maria&from=2026-12-01T00:00:00.000Z&to=2026-12-02T00:00:00.000Z",
        );

        expect(response.status).toBe(200);
        const { where } = prismaMock.auditLog.findMany.mock.calls[0][0];
        expect(where.action.in).toEqual(
            expect.arrayContaining([
                "user.created",
                "user.updated",
                "role.updated",
                "role.deleted",
            ]),
        );
        expect(where.action.in).not.toContain("order.approved");
        expect(where.OR).toEqual(
            expect.arrayContaining([
                { summary: { contains: "maria", mode: "insensitive" } },
                { actorName: { contains: "maria", mode: "insensitive" } },
                { actorUsername: { contains: "maria", mode: "insensitive" } },
                { entityId: { contains: "maria", mode: "insensitive" } },
            ]),
        );
        expect(where.createdAt).toEqual({
            gte: new Date("2026-12-01T00:00:00.000Z"),
            lte: new Date("2026-12-02T00:00:00.000Z"),
        });
    });

    it("applies a single action filter without widening it to the category", async () => {
        const response = await getAuditLog(
            "?category=access&action=user.deactivated",
        );

        expect(response.status).toBe(200);
        const { where } = prismaMock.auditLog.findMany.mock.calls[0][0];
        expect(where.action).toBe("user.deactivated");
    });

    it("rejects an action that does not belong to the chosen category", async () => {
        const response = await getAuditLog(
            "?category=access&action=sale.voided",
        );

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({
            message: "Choose a valid action for this category",
        });
        expect(prismaMock.auditLog.findMany).not.toHaveBeenCalled();
    });

    it("rejects unknown filters and ranges that run backwards", async () => {
        const unknown = await getAuditLog("?category=everything");
        expect(unknown.status).toBe(400);

        const backwards = await getAuditLog(
            "?from=2026-12-05T00:00:00.000Z&to=2026-12-01T00:00:00.000Z",
        );
        expect(backwards.status).toBe(400);
        await expect(backwards.json()).resolves.toEqual({
            message: "The start date must be before the end date",
        });
    });

    it("keeps database failures behind a generic message", async () => {
        prismaMock.auditLog.findMany.mockRejectedValue(
            new Error("connection refused"),
        );

        const response = await getAuditLog();

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toEqual({
            message: "Something went wrong",
        });
    });
});
