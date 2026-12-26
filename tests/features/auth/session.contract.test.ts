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

const admin = {
    id: "admin-1",
    name: "Store Admin",
    username: "admin",
    isAdmin: true,
    isActive: true,
    sessionVersion: 3,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-12-15T12:00:00.000Z"),
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionState.token = "";
    process.env.AUTH_SESSION_SECRET = "a".repeat(32);
    prismaMock.user.findUnique.mockResolvedValue(admin);
});

describe("admin session", () => {
    it("accepts a session matching the current session version", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);

        await expect(getCurrentAdmin()).resolves.toEqual({
            id: admin.id,
            name: admin.name,
            username: admin.username,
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

    it("rejects non-admin accounts even with a valid token", async () => {
        sessionState.token = await createAuthSession(admin.id, 3);
        prismaMock.user.findUnique.mockResolvedValue({
            ...admin,
            isAdmin: false,
        });

        await expect(getCurrentAdmin()).resolves.toBeNull();
    });
});
