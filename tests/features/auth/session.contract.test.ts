import { beforeEach, describe, expect, it, vi } from "vitest";

const { sessionState, prismaMock } = vi.hoisted(() => ({
    sessionState: { token: "" },
    prismaMock: { user: { findUnique: vi.fn() } },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ io: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/headers", () => ({
    cookies: vi.fn(async () => ({
        get: () =>
            sessionState.token
                ? { value: sessionState.token }
                : undefined,
    })),
}));
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { createAuthSession, getCurrentAdmin } from "@/features/auth/session";
import { ALL_PERMISSION_KEYS } from "@/shared/lib/permissions";

const admin = {
    id: "admin-1",
    name: "Store Admin",
    username: "admin",
    isAdmin: true,
    isActive: true,
    sessionVersion: 3,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-12-15T12:00:00.000Z"),
    role: {
        id: "role-manager",
        slug: "manager",
        name: "Manager",
        permissions: [
            { permission: { key: "products.view" } },
            { permission: { key: "products.manage" } },
        ],
    },
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionState.token = "";
    process.env.AUTH_SESSION_SECRET = "a".repeat(32);
    prismaMock.user.findUnique.mockResolvedValue(admin);
});

describe("admin session", () => {
    it("accepts a session matching the current session version and loads its role", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);

        await expect(getCurrentAdmin()).resolves.toEqual({
            id: admin.id,
            name: admin.name,
            username: admin.username,
            role: { id: "role-manager", slug: "manager", name: "Manager" },
            permissions: ["products.view", "products.manage"],
            isSuperAdmin: false,
            dataScopes: { sales: "OWN" },
            createdAt: admin.createdAt,
        });
    });

    it("rejects sessions issued before the session version changed", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);
        prismaMock.user.findUnique.mockResolvedValue({
            ...admin,
            sessionVersion: 4,
        });

        await expect(getCurrentAdmin()).resolves.toBeNull();
    });

    it("rejects deactivated accounts even with a valid token", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);
        prismaMock.user.findUnique.mockResolvedValue({
            ...admin,
            isActive: false,
        });

        await expect(getCurrentAdmin()).resolves.toBeNull();
    });

    it("grants every permission to the Super Admin role", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);
        prismaMock.user.findUnique.mockResolvedValue({
            ...admin,
            role: {
                id: "role-super",
                slug: "super-admin",
                name: "Super Admin",
                permissions: [],
            },
        });

        const current = await getCurrentAdmin();

        expect(current?.isSuperAdmin).toBe(true);
        expect(current?.permissions).toEqual(ALL_PERMISSION_KEYS);
    });
});
