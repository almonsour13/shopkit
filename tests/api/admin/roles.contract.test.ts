import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    prismaMock: {
        role: {
            findMany: vi.fn(),
            findFirst: vi.fn(),
            findUnique: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
        rolePermission: { deleteMany: vi.fn() },
        permission: { findMany: vi.fn() },
        auditLog: { create: vi.fn().mockResolvedValue({}) },
        $transaction: vi.fn(),
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { GET as listRoles, POST as createRole } from "@/app/api/admin/roles/route";
import {
    DELETE as deleteRole,
    PATCH as updateRole,
} from "@/app/api/admin/roles/[id]/route";
import { ALL_PERMISSION_KEYS } from "@/shared/lib/permissions";

const roleRow = (overrides: Record<string, unknown> = {}) => ({
    id: "role-manager",
    slug: "manager",
    name: "Manager",
    description: "Runs the store",
    isSystem: true,
    permissions: [{ permission: { key: "products.view" } }],
    _count: { users: 2 },
    ...overrides,
});

const params = (id: string) => ({ params: Promise.resolve({ id }) });

const jsonRequest = (path: string, method: string, body: unknown) =>
    new Request(`http://localhost${path}`, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({
        ok: true,
        admin: { id: "admin-1", name: "Owner", username: "owner" },
    });
    prismaMock.$transaction.mockImplementation(
        async (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("GET /api/admin/roles", () => {
    it("sorts Super Admin first and expands the full permission set", async () => {
        prismaMock.role.findMany.mockResolvedValue([
            roleRow(),
            roleRow({
                id: "role-super",
                slug: "super-admin",
                name: "Super Admin",
                isSystem: true,
                permissions: [],
                _count: { users: 1 },
            }),
            roleRow({
                id: "role-night",
                slug: "night-shift",
                name: "Night Shift",
                isSystem: false,
                _count: { users: 0 },
            }),
        ]);

        const response = await listRoles();

        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body.items.map((role: { slug: string }) => role.slug)).toEqual([
            "super-admin",
            "manager",
            "night-shift",
        ]);
        expect(body.items[0].isSuperAdmin).toBe(true);
        expect(body.items[0].permissions).toEqual(ALL_PERMISSION_KEYS);
        expect(body.items[1]).toMatchObject({ userCount: 2 });
    });
});

describe("POST /api/admin/roles", () => {
    it("requires at least one known permission", async () => {
        const response = await createRole(
            jsonRequest("/api/admin/roles", "POST", {
                name: "Night Shift",
                permissions: [],
            }),
        );

        expect(response.status).toBe(400);
        expect(prismaMock.role.create).not.toHaveBeenCalled();
    });

    it("returns 409 for a duplicate role name", async () => {
        prismaMock.role.findFirst.mockResolvedValue({ id: "role-manager" });

        const response = await createRole(
            jsonRequest("/api/admin/roles", "POST", {
                name: "Manager",
                permissions: ["products.view"],
            }),
        );

        expect(response.status).toBe(409);
    });

    it("creates a custom role with a unique slug", async () => {
        prismaMock.role.findFirst.mockResolvedValue(null);
        prismaMock.permission.findMany.mockResolvedValue([
            { id: "perm_products_view" },
        ]);
        prismaMock.role.findMany.mockResolvedValue([{ slug: "night-shift" }]);
        prismaMock.role.create.mockResolvedValue(
            roleRow({
                id: "role-night",
                slug: "night-shift-2",
                name: "Night Shift",
                isSystem: false,
                _count: { users: 0 },
            }),
        );

        const response = await createRole(
            jsonRequest("/api/admin/roles", "POST", {
                name: "Night Shift",
                description: "Evening crew",
                permissions: ["products.view"],
            }),
        );

        expect(response.status).toBe(201);
        expect(prismaMock.role.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    slug: "night-shift-2",
                    name: "Night Shift",
                    description: "Evening crew",
                    permissions: {
                        create: [{ permissionId: "perm_products_view" }],
                    },
                }),
            }),
        );
    });
});

describe("PATCH /api/admin/roles/[id]", () => {
    it("locks the Super Admin role", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-super",
            slug: "super-admin",
            name: "Super Admin",
            isSystem: true,
        });

        const response = await updateRole(
            jsonRequest("/api/admin/roles/role-super", "PATCH", {
                name: "Super Admin",
                permissions: ["products.view"],
            }),
            params("role-super"),
        );

        expect(response.status).toBe(409);
    });

    it("refuses to rename a built-in role", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-manager",
            slug: "manager",
            name: "Manager",
            isSystem: true,
        });

        const response = await updateRole(
            jsonRequest("/api/admin/roles/role-manager", "PATCH", {
                name: "Store Manager",
                permissions: ["products.view"],
            }),
            params("role-manager"),
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toEqual({
            message: "Built-in roles can't be renamed",
        });
    });

    it("replaces the permissions of a role", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-night",
            slug: "night-shift",
            name: "Night Shift",
            isSystem: false,
            permissions: [{ permission: { key: "products.view" } }],
        });
        prismaMock.role.findFirst.mockResolvedValue(null);
        prismaMock.permission.findMany.mockResolvedValue([
            { id: "perm_pos_use" },
            { id: "perm_products_view" },
        ]);
        prismaMock.role.update.mockResolvedValue(
            roleRow({
                id: "role-night",
                slug: "night-shift",
                name: "Night Shift",
                isSystem: false,
                permissions: [
                    { permission: { key: "pos.use" } },
                    { permission: { key: "products.view" } },
                ],
                _count: { users: 1 },
            }),
        );

        const response = await updateRole(
            jsonRequest("/api/admin/roles/role-night", "PATCH", {
                name: "Night Shift",
                description: "Evening crew",
                permissions: ["pos.use", "products.view"],
            }),
            params("role-night"),
        );

        expect(response.status).toBe(200);
        expect(prismaMock.rolePermission.deleteMany).toHaveBeenCalledWith({
            where: { roleId: "role-night" },
        });
        expect(prismaMock.role.update).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: "role-night" },
                data: expect.objectContaining({
                    permissions: {
                        create: [
                            { permissionId: "perm_pos_use" },
                            { permissionId: "perm_products_view" },
                        ],
                    },
                }),
            }),
        );
    });
});

describe("DELETE /api/admin/roles/[id]", () => {
    it("refuses to delete a built-in role", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-cashier",
            isSystem: true,
            _count: { users: 0 },
        });

        const response = await deleteRole(
            new Request("http://localhost/api/admin/roles/role-cashier", {
                method: "DELETE",
            }),
            params("role-cashier"),
        );

        expect(response.status).toBe(409);
        expect(prismaMock.role.delete).not.toHaveBeenCalled();
    });

    it("refuses to delete a role that still has users", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-night",
            isSystem: false,
            _count: { users: 2 },
        });

        const response = await deleteRole(
            new Request("http://localhost/api/admin/roles/role-night", {
                method: "DELETE",
            }),
            params("role-night"),
        );

        expect(response.status).toBe(409);
        expect(prismaMock.role.delete).not.toHaveBeenCalled();
    });

    it("deletes an unused custom role", async () => {
        prismaMock.role.findUnique.mockResolvedValue({
            id: "role-night",
            name: "Night Shift",
            isSystem: false,
            permissions: [{ permission: { key: "products.view" } }],
            _count: { users: 0 },
        });
        prismaMock.role.delete.mockResolvedValue({ id: "role-night" });

        const response = await deleteRole(
            new Request("http://localhost/api/admin/roles/role-night", {
                method: "DELETE",
            }),
            params("role-night"),
        );

        expect(response.status).toBe(200);
        expect(prismaMock.role.delete).toHaveBeenCalledWith({
            where: { id: "role-night" },
        });
    });
});
