import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, bcryptMock, limitMock, prismaMock } = vi.hoisted(() => ({
    authMock: {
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
    prismaMock: { user: { findUnique: vi.fn() } },
}));

vi.mock("server-only", () => ({}));
vi.mock("bcryptjs", () => ({ default: bcryptMock }));
vi.mock("@/features/auth/login-rate-limit", () => limitMock);
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { POST } from "@/app/api/auth/login/route";

const updatedAt = new Date("2026-12-15T12:00:00.000Z");

beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_USERNAME = "admin";
    authMock.createAuthSession.mockResolvedValue("session-token");
    bcryptMock.compare.mockResolvedValue(true);
    limitMock.getLoginRateLimit.mockReturnValue({ allowed: true, retryAfterSeconds: 0 });
    prismaMock.user.findUnique.mockResolvedValue({
        id: "admin-1",
        name: "Store Admin",
        username: "admin",
        password: "password-hash",
        updatedAt,
    });
});

function request() {
    return new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "correct-password" }),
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

    it("records failed credentials and accepts the current admin", async () => {
        bcryptMock.compare.mockResolvedValueOnce(false);
        const rejected = await POST(request());

        expect(rejected.status).toBe(401);
        expect(limitMock.recordLoginFailure).toHaveBeenCalledWith("attempt-key");

        bcryptMock.compare.mockResolvedValueOnce(true);
        const accepted = await POST(request());

        expect(accepted.status).toBe(200);
        expect(authMock.createAuthSession).toHaveBeenCalledWith("admin-1", updatedAt);
        expect(limitMock.clearLoginFailures).toHaveBeenCalledWith("attempt-key");
    });
});
