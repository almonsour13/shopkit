import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
    clearLoginFailures,
    getLoginAttemptKey,
    getLoginRateLimit,
    recordLoginFailure,
} from "@/features/auth/login-rate-limit";

const windowMs = 15 * 60 * 1000;

describe("login rate limit", () => {
    it("blocks the sixth failed attempt for the remainder of the window", () => {
        const key = getLoginAttemptKey(
            new Request("http://localhost/api/auth/login", {
                headers: { "x-forwarded-for": "192.0.2.10" },
            }),
            " Admin ",
        );
        const startedAt = 1_000_000;

        for (let attempt = 0; attempt < 5; attempt += 1) {
            recordLoginFailure(key, startedAt + attempt);
        }

        expect(getLoginRateLimit(key, startedAt + 10)).toEqual({
            allowed: false,
            retryAfterSeconds: 900,
        });
        expect(getLoginRateLimit(key, startedAt + windowMs + 1).allowed).toBe(true);
        clearLoginFailures(key);
    });

    it("isolates attempts by client address and normalized username", () => {
        const request = (ip: string) =>
            new Request("http://localhost/api/auth/login", {
                headers: { "x-forwarded-for": ip },
            });
        const key = getLoginAttemptKey(request("192.0.2.11"), "admin");

        for (let attempt = 0; attempt < 5; attempt += 1) {
            recordLoginFailure(key, 2_000_000 + attempt);
        }

        expect(
            getLoginRateLimit(
                getLoginAttemptKey(request("192.0.2.12"), "admin"),
                2_000_010,
            ).allowed,
        ).toBe(true);
        expect(
            getLoginRateLimit(
                getLoginAttemptKey(request("192.0.2.11"), "other"),
                2_000_010,
            ).allowed,
        ).toBe(true);
        clearLoginFailures(key);
    });
});
