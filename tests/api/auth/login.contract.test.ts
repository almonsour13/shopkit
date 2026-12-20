import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, bcryptMock, limitMock, prismaMock } = vi.hoisted(() => ({
    authMock: {
        sessionUserSelect: {},
        toAuthUser: vi.fn((user: { id: string; name: string; username: string }) => ({
            id: user.id,
            name: user.name,
            username: user.username,
            role: null,
            permissions: [],
            isSuperAdmin: false,
        })),
        createAuthSession: vi.fn(),
        setAuthSessionCookie: vi.fn((response: Response) => response),
    },
    bcryptMock: { compare: vi.fn() },
    limitMock: {
        clearLoginFailures: vi.fn(),
        getLoginAttemptKey: vi.fn(() => "attempt-key"),
        getLoginRateLimit: vi.fn(() => ({ allowed: true, retryAfterSeconds: 0 })),
        recordLoginFailure: vi.fn(),
    },
    prismaMock: {
        user: { findUnique: vi.fn() },
        $executeRaw: vi.fn(),
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("bcryptjs", () => ({ default: bcryptMock }));
vi.mock("@/features/auth/login-rate-limit", () => limitMock);
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { POST } from "@/app/api/auth/login/route";

const user = {
    id: "admin-1",
    name: "Store Admin",
    username: "admin",
    password: "password-hash",
    isAdmin: true,
    isActive: true,
    sessionVersion: 2,
    updatedAt: new Date("2026-12-15T12:00:00.000Z"),
};

beforeEach(() => {
    vi.clearAllMocks();
    authMock.createAuthSession.mockResolvedValue("session-token");
    bcryptMock.compare.mockResolvedValue(true);
    limitMock.getLoginRateLimit.mockReturnValue({ allowed: true, retryAfterSeconds: 0 });
    prismaMock.user.findUnique.mockResolvedValue(user);
    prismaMock.$executeRaw.mockResolvedValue(1);
});

function request(body: unknown = { username: "admin", password: "correct-password" }) {
    return new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    });
}

describe("POST /api/auth/login", () => {
    it("returns 429 with Retry-After before reading account data when throttled", async () => {
        limitMock.getLoginRateLimit.mockReturnValue({
            allowed: false,
            retryAfterSeconds: 321,
        });

        const response = await POST(request());

        expect(response.status).toBe(429);
        expect(response.headers.get("retry-after")).toBe("321");
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it("records failed credentials and accepts any active admin account", async () => {
        bcryptMock.compare.mockResolvedValueOnce(false);
        const rejected = await POST(request());

        expect(rejected.status).toBe(401);
        expect(limitMock.recordLoginFailure).toHaveBeenCalledWith("attempt-key");

        bcryptMock.compare.mockResolvedValueOnce(true);
        const accepted = await POST(request());

        expect(accepted.status).toBe(200);
        expect(authMock.createAuthSession).toHaveBeenCalledWith("admin-1", 2);
        expect(prismaMock.$executeRaw).toHaveBeenCalled();
        expect(limitMock.clearLoginFailures).toHaveBeenCalledWith("attempt-key");
    });

    it("normalises the username before lookup", async () => {
        await POST(request({ username: "  ADMIN ", password: "correct-password" }));

        expect(prismaMock.user.findUnique).toHaveBeenCalledWith(
            expect.objectContaining({ where: { username: "admin" } }),
        );
    });

    it("blocks deactivated accounts after checking the password", async () => {
        prismaMock.user.findUnique.mockResolvedValue({ ...user, isActive: false });

        const response = await POST(request());

        expect(response.status).toBe(403);
        await expect(response.json()).resolves.toEqual({
            message:
                "This account has been deactivated. Ask an administrator to reactivate it.",
        });
        expect(authMock.createAuthSession).not.toHaveBeenCalled();
    });

    it("rejects signed-in accounts that are not admins", async () => {
        prismaMock.user.findUnique.mockResolvedValue({ ...user, isAdmin: false });

        const response = await POST(request());

        expect(response.status).toBe(401);
        expect(authMock.createAuthSession).not.toHaveBeenCalled();
    });
});
