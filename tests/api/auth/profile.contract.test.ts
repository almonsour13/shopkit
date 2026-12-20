import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, prismaMock } = vi.hoisted(() => ({
    authMock: {
        requireAdmin: vi.fn(),
        sessionUserSelect: {},
        toAuthUser: vi.fn((user: { id: string; name: string; username: string }) => ({
            id: user.id,
            name: user.name,
            username: user.username,
            role: { id: "role-1", slug: "manager", name: "Manager" },
            permissions: ["products.view"],
            isSuperAdmin: false,
        })),
        createAuthSession: vi.fn(),
        setAuthSessionCookie: vi.fn((response: NextResponse) => response),
    },
    prismaMock: { user: { update: vi.fn() } },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { PATCH } from "@/app/api/auth/profile/route";

const patch = (body: unknown) =>
    PATCH(
        new Request("http://localhost/api/auth/profile", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
        }),
    );

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requireAdmin.mockResolvedValue({ id: "admin-1", name: "Old Name" });
    authMock.createAuthSession.mockResolvedValue("fresh-session-token");
    authMock.setAuthSessionCookie.mockImplementation((response: NextResponse) => response);
    prismaMock.user.update.mockResolvedValue({
        id: "admin-1",
        name: "New Name",
        username: "owner",
        sessionVersion: 4,
    });
});

describe("PATCH /api/auth/profile", () => {
    it("saves the trimmed name and returns the refreshed session user", async () => {
        const response = await patch({ name: "  New Name  " });

        expect(response.status).toBe(200);
        expect(prismaMock.user.update).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: "admin-1" },
                data: { name: "New Name" },
            }),
        );
        expect(authMock.createAuthSession).toHaveBeenCalledWith("admin-1", 4);
        expect(authMock.setAuthSessionCookie).toHaveBeenCalledWith(response, "fresh-session-token");
        expect(await response.json()).toEqual({
            user: {
                id: "admin-1",
                name: "New Name",
                username: "owner",
                role: { id: "role-1", slug: "manager", name: "Manager" },
                permissions: ["products.view"],
                isSuperAdmin: false,
            },
        });
    });

    it("requires an admin", async () => {
        authMock.requireAdmin.mockResolvedValue(null);

        expect((await patch({ name: "X" })).status).toBe(401);
        expect(prismaMock.user.update).not.toHaveBeenCalled();
    });

    it("rejects an empty name without touching the database", async () => {
        const response = await patch({ name: "   " });

        expect(response.status).toBe(400);
        expect(prismaMock.user.update).not.toHaveBeenCalled();
    });
});
