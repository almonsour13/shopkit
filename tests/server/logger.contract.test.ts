import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { logger } from "@/server/infrastructure/logger";

const parseLine = (call: unknown[]) => JSON.parse(String(call[0])) as Record<string, unknown>;

describe("server logger", () => {
    beforeEach(() => {
        process.env.LOG_LEVEL = "debug";
    });

    afterEach(() => {
        delete process.env.LOG_LEVEL;
        vi.restoreAllMocks();
    });

    it("writes a structured JSON entry with message and context", () => {
        const info = vi.spyOn(console, "info").mockImplementation(() => {});

        logger.info("Order loaded", { orderNumber: 42, itemCount: 3 });

        expect(info).toHaveBeenCalledTimes(1);
        const entry = parseLine(info.mock.calls[0]);
        expect(entry).toMatchObject({
            level: "info",
            message: "Order loaded",
            orderNumber: 42,
            itemCount: 3,
        });
        expect(typeof entry.time).toBe("string");
    });

    it("includes child context and respects the configured log level", () => {
        process.env.LOG_LEVEL = "warn";
        const info = vi.spyOn(console, "info").mockImplementation(() => {});
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const log = logger.child({ route: "POST /api/admin/orders" });

        log.info("Request completed");
        log.warn("Walk-in sale rejected: insufficient stock", { orderNumber: 42 });

        expect(info).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledTimes(1);
        expect(parseLine(warn.mock.calls[0])).toMatchObject({
            level: "warn",
            route: "POST /api/admin/orders",
            message: "Walk-in sale rejected: insufficient stock",
            orderNumber: 42,
        });
    });

    it("redacts sensitive fields and credentials embedded in errors", () => {
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        const failure = new Error(
            "login failed for postgres://admin:sup3r-secret@db.internal/shop password=hunter2 token=abc123",
        );
        failure.name = "DatabaseError";

        logger.error("Request failed", {
            error: failure,
            password: "hunter2",
            nested: {
                authorization: "Bearer secret-token",
                apiKey: "key-123",
                orderNumber: 42,
            },
        });

        const raw = String(errorSpy.mock.calls[0][0]);
        expect(raw).not.toContain("hunter2");
        expect(raw).not.toContain("sup3r-secret");
        expect(raw).not.toContain("abc123");
        expect(raw).not.toContain("secret-token");
        expect(raw).not.toContain("key-123");

        const entry = parseLine(errorSpy.mock.calls[0]);
        expect(entry.password).toBe("[REDACTED]");
        expect(entry.nested).toMatchObject({
            authorization: "[REDACTED]",
            apiKey: "[REDACTED]",
            orderNumber: 42,
        });
        expect(entry.error).toMatchObject({
            name: "DatabaseError",
            message:
                "login failed for postgres://admin:[REDACTED]@db.internal/shop password=[REDACTED] token=[REDACTED]",
        });
    });

    it("stays silent when LOG_LEVEL is silent", () => {
        process.env.LOG_LEVEL = "silent";
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        logger.error("Should not be written", { error: new Error("boom") });

        expect(errorSpy).not.toHaveBeenCalled();
    });
});
