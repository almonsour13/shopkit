import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, bcryptMock, accountMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    bcryptMock: { hash: vi.fn() },
    accountMock: { getAdminActivity: vi.fn() },
    prismaMock: {
        user: {
            findMany: vi.fn(),
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            count: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
        },
        role: { findMany: vi.fn(), findUnique: vi.fn() },
        auditLog: { create: vi.fn().mockResolvedValue({}) },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("bcryptjs", () => ({ default: bcryptMock }));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/features/admin/account", () => accountMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import {
    GET as listUsers,
    POST as createUser,
} from "@/app/api/admin/users/route";
import {
    GET as getUser,
    PATCH as updateUser,
} from "@/app/api/admin/users/[id]/route";
import { POST as setUserStatus } from "@/app/api/admin/users/[id]/status/route";
import { POST as resetUserPassword } from "@/app/api/admin/users/[id]/password/route";

const currentAdmin = { id: "admin-1", name: "Owner", username: "admin" };

const userRow = (overrides: Record<string, unknown> = {}) => ({
    id: "user-2",
    name: "Maria Santos",
    username: "maria",
    isActive: true,
    deactivatedAt: null,
    lastLoginAt: null,
    createdAt: new Date("2026-12-01T00:00:00.000Z"),
    updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    role: { id: "role-manager", slug: "manager", name: "Manager" },
    ...overrides,
});

const params = (id: string) => ({ params: Promise.resolve({ id }) });

const jsonRequest = (path: string, method: string, body?: unknown) =>
    new Request(`http://localhost${path}`, {
        method,
        headers: { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

const forbidden = () => ({
    ok: false,
    response: Response.json(
        { message: "You don't have permission to do that." },
        { status: 403 },
    ),
});

beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_USERNAME = "admin";
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: currentAdmin });
    bcryptMock.hash.mockResolvedValue("hashed-password");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/users", () => {
    it("returns 403 without loading users when the role lacks users.view", async () => {
        authMock.requirePermission.mockResolvedValue(forbidden());

        const response = await listUsers();

        expect(authMock.requirePermission).toHaveBeenCalledWith("users.view");
        expect(response.status).toBe(403);
        expect(prismaMock.user.findMany).not.toHaveBeenCalled();
    });

    it("returns users with owner flags and role options", async () => {
        prismaMock.user.findMany.mockResolvedValue([
            userRow({
                id: "admin-1",
                name: "Owner",
                username: "admin",
                role: { id: "role-super", slug: "super-admin", name: "Super Admin" },
            }),
            userRow(),
        ]);
        prismaMock.role.findMany.mockResolvedValue([
            { id: "role-manager", slug: "manager", name: "Manager", isSystem: true },
        ]);

        const response = await listUsers();

        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.items[0]).toMatchObject({
            username: "admin",
            isOwner: true,
            isSuperAdmin: true,
        });
        expect(body.items[1]).toMatchObject({
            username: "maria",
            isOwner: false,
            isSuperAdmin: false,
        });
        expect(body.roles).toEqual([
            {
                id: "role-manager",
                slug: "manager",
                name: "Manager",
                isSystem: true,
                isSuperAdmin: false,
            },
        ]);
    });
});

describe("POST /api/admin/users", () => {
    const validBody = {
        name: "Maria Santos",
        username: " Maria ",
        password: "temporary-pass",
        roleId: "role-manager",
    };

    it("rejects a short password", async () => {
        const response = await createUser(
            jsonRequest("/api/admin/users", "POST", {
                ...validBody,
                password: "short",
            }),
        );

        expect(response.status).toBe(400);
        expect(prismaMock.user.create).not.toHaveBeenCalled();
    });

    it("returns 409 when the username is taken", async () => {
        prismaMock.role.findUnique.mockResolvedValue({ id: "role-manager" });
        prismaMock.user.findUnique.mockResolvedValue({ id: "existing" });

        const response = await createUser(
            jsonRequest("/api/admin/users", "POST", validBody),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "That username is already taken",
        });
    });

    it("creates an admin account with a lowercase username and hashed password", async () => {
        prismaMock.role.findUnique.mockResolvedValue({ id: "role-manager" });
        prismaMock.user.findUnique.mockResolvedValue(null);
        prismaMock.user.create.mockResolvedValue(userRow());

        const response = await createUser(
            jsonRequest("/api/admin/users", "POST", validBody),
        );

        expect(response.status).toBe(201);
        expect(prismaMock.user.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    name: "Maria Santos",
                    username: "maria",
                    password: "hashed-password",
                    isAdmin: true,
                    roleId: "role-manager",
                },
            }),
        );
    });
});

describe("PATCH /api/admin/users/[id]", () => {
    it("refuses to change your own role", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({
                id: "admin-1",
                username: "someone-else",
                roleId: "role-manager",
                role: { slug: "manager" },
            }),
        );
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-cashier",
            slug: "cashier",
        });

        const response = await updateUser(
            jsonRequest("/api/admin/users/admin-1", "PATCH", {
                name: "Owner",
                username: "someone-else",
                roleId: "role-cashier",
            }),
            params("admin-1"),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "You can't change your own role",
        });
    });

    it("keeps the primary owner on the Super Admin role", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({
                id: "user-9",
                username: "admin",
                roleId: "role-super",
                role: { slug: "super-admin" },
            }),
        );
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-manager",
            slug: "manager",
        });

        const response = await updateUser(
            jsonRequest("/api/admin/users/user-9", "PATCH", {
                name: "Owner",
                username: "admin",
                roleId: "role-manager",
            }),
            params("user-9"),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "The primary owner must keep the Super Admin role",
        });
    });

    it("refuses to demote the last active Super Admin", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({
                id: "user-9",
                username: "boss",
                roleId: "role-super",
                role: { slug: "super-admin" },
            }),
        );
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-manager",
            slug: "manager",
        });
        prismaMock.user.count.mockResolvedValue(0);

        const response = await updateUser(
            jsonRequest("/api/admin/users/user-9", "PATCH", {
                name: "Boss",
                username: "boss",
                roleId: "role-manager",
            }),
            params("user-9"),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "At least one active Super Admin is required",
        });
        expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it("updates name, username, and role", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({ role: { slug: "manager" } }),
        );
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-cashier",
            slug: "cashier",
        });
        prismaMock.user.findFirst.mockResolvedValue(null);
        prismaMock.user.update.mockResolvedValue(
            userRow({
                name: "Maria S.",
                username: "maria.s",
                role: { id: "role-cashier", slug: "cashier", name: "Cashier" },
            }),
        );

        const response = await updateUser(
            jsonRequest("/api/admin/users/user-2", "PATCH", {
                name: "Maria S.",
                username: "maria.s",
                roleId: "role-cashier",
            }),
            params("user-2"),
        );

        expect(response.status).toBe(200);
        expect(prismaMock.user.update).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: "user-2" },
                data: {
                    name: "Maria S.",
                    username: "maria.s",
                    roleId: "role-cashier",
                },
            }),
        );
    });
});

describe("GET /api/admin/users/[id]", () => {
    it("returns account details with recent activity", async () => {
        prismaMock.user.findUnique.mockResolvedValue(userRow());
        accountMock.getAdminActivity.mockResolvedValue({
            days: 30,
            onlineOrdersReviewed: 2,
            walkInSales: 4,
            stockUpdates: 1,
            productsAdded: 0,
            salesVoided: 0,
            lastActiveAt: new Date("2026-12-19T08:00:00.000Z"),
        });

        const response = await getUser(
            new Request("http://localhost/api/admin/users/user-2"),
            params("user-2"),
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            id: "user-2",
            activity: {
                walkInSales: 4,
                lastActiveAt: "2026-12-19T08:00:00.000Z",
            },
        });
    });

    it("returns 404 for an unknown user", async () => {
        prismaMock.user.findUnique.mockResolvedValue(null);

        const response = await getUser(
            new Request("http://localhost/api/admin/users/missing"),
            params("missing"),
        );

        expect(response.status).toBe(404);
        expect(accountMock.getAdminActivity).not.toHaveBeenCalled();
    });
});

describe("POST /api/admin/users/[id]/status", () => {
    it("refuses to deactivate your own account", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({ id: "admin-1", username: "admin", role: { slug: "manager" } }),
        );

        const response = await setUserStatus(
            jsonRequest("/api/admin/users/admin-1/status", "POST", {
                isActive: false,
            }),
            params("admin-1"),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "You can't deactivate your own account",
        });
    });

    it("deactivates a user and revokes their sessions", async () => {
        prismaMock.user.findUnique.mockResolvedValue(userRow());
        prismaMock.user.update.mockResolvedValue(
            userRow({ isActive: false, deactivatedAt: new Date() }),
        );

        const response = await setUserStatus(
            jsonRequest("/api/admin/users/user-2/status", "POST", {
                isActive: false,
            }),
            params("user-2"),
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ isActive: false });
        expect(prismaMock.user.update).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: "user-2" },
                data: expect.objectContaining({
                    isActive: false,
                    sessionVersion: { increment: 1 },
                }),
            }),
        );
    });
});

describe("POST /api/admin/users/[id]/password", () => {
    it("refuses to reset the primary owner's password from here", async () => {
        prismaMock.user.findUnique.mockResolvedValue(
            userRow({ id: "user-9", username: "admin" }),
        );

        const response = await resetUserPassword(
            jsonRequest("/api/admin/users/user-9/password", "POST", {
                newPassword: "new-password-123",
            }),
            params("user-9"),
        );

        expect(response.status).toBe(409);
        expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it("stores a new hash and signs the user out everywhere", async () => {
        prismaMock.user.findUnique.mockResolvedValue(userRow());

        const response = await resetUserPassword(
            jsonRequest("/api/admin/users/user-2/password", "POST", {
                newPassword: "new-password-123",
            }),
            params("user-2"),
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ success: true });
        expect(bcryptMock.hash).toHaveBeenCalledWith("new-password-123", 12);
        expect(prismaMock.user.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    password: "hashed-password",
                    sessionVersion: { increment: 1 },
                }),
            }),
        );
    });
});
