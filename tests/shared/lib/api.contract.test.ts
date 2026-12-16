import { describe, expect, it } from "vitest";
import { ApiClientError, errorMessage } from "@/shared/lib/api";

describe("errorMessage", () => {
    it("keeps actionable client errors", () => {
        expect(errorMessage(new ApiClientError(400, "Invalid product data"))).toBe(
            "Invalid product data",
        );
    });

    it("replaces server diagnostics with safe copy", () => {
        expect(errorMessage(new ApiClientError(500, "Prisma connection details"))).toBe(
            "Something went wrong. Please try again.",
        );
    });

    it("gives connection failures a recovery hint", () => {
        expect(errorMessage(new ApiClientError(0, "Cannot reach the server"))).toBe(
            "We couldn't reach the server. Check your connection and try again.",
        );
    });
});
