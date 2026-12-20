import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, bcryptMock, prismaMock } = vi.hoisted(() => ({
    authMock: {
        requireAdmin: vi.fn(),
        createAuthSession: vi.fn(),
        setAuthSessionCookie: vi.fn((response: NextResponse) => response),
    },
    bcryptMock: { compare: vi.fn(), hash: vi.fn() },
    prismaMock: {
        user: { findUnique: vi.fn(), update: vi.fn() },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("bcryptjs", () => ({ default: bcryptMock }));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { POST } from "@/app/api/auth/password/route";

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requireAdmin.mockResolvedValue({ id: "admin-1", name: "Store Admin" });
    authMock.createAuthSession.mockResolvedValue("fresh-session-token");
    authMock.setAuthSessionCookie.mockImplementation((response: NextResponse) => response);
    bcryptMock.compare.mockResolvedValue(true);
    bcryptMock.hash.mockResolvedValue("new-password-hash");
    prismaMock.user.findUnique.mockResolvedValue({ password: "current-password-hash" });
    prismaMock.user.update.mockResolvedValue({ sessionVersion: 3 });
});

describe("POST /api/auth/password", () => {
    it("bumps the session version so other devices sign out", async () => {
        const response = await POST(
            new Request("http://localhost/api/auth/password", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    currentPassword: "current-password",
                    newPassword: "new-password-123",
                    confirmPassword: "new-password-123",
                }),
            }),
        );

        expect(response.status).toBe(200);
        expect(prismaMock.user.update).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    sessionVersion: { increment: 1 },
                }),
            }),
        );
        expect(authMock.createAuthSession).toHaveBeenCalledWith("admin-1", 3);
        expect(authMock.setAuthSessionCookie).toHaveBeenCalledWith(
            response,
            "fresh-session-token",
        );
        expect(await response.json()).toEqual({ success: true });
    });
});
