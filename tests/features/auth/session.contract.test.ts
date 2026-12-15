import { beforeEach, describe, expect, it, vi } from "vitest";

const { sessionState, prismaMock } = vi.hoisted(() => ({
    sessionState: { token: "" },
    prismaMock: { user: { findFirst: vi.fn() } },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ io: vi.fn() }));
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

const authVersion = new Date("2026-12-15T12:00:00.000Z");
const admin = {
    id: "admin-1",
    name: "Store Admin",
    username: "admin",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: authVersion,
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionState.token = "";
    process.env.AUTH_SESSION_SECRET = "a".repeat(32);
    process.env.ADMIN_USERNAME = "admin";
    prismaMock.user.findFirst.mockResolvedValue(admin);
});

describe("admin session account version", () => {
    it("accepts a session matching the current account version", async () => {
        sessionState.token = await createAuthSession(admin.id, authVersion);

        await expect(getCurrentAdmin()).resolves.toEqual({
            id: admin.id,
            name: admin.name,
            username: admin.username,
            createdAt: admin.createdAt,
        });
    });

    it("rejects sessions issued before the account version changed", async () => {
        sessionState.token = await createAuthSession(admin.id, authVersion);
        prismaMock.user.findFirst.mockResolvedValue({
            ...admin,
            updatedAt: new Date("2026-12-15T12:01:00.000Z"),
        });

        await expect(getCurrentAdmin()).resolves.toBeNull();
    });
});
