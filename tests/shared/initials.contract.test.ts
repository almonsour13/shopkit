import { describe, expect, it } from "vitest";

import { getInitials } from "@/shared/lib/initials";

describe("getInitials", () => {
    it("uses the first letter of the first and last word", () => {
        expect(getInitials("Ana Cruz")).toBe("AC");
        expect(getInitials("  ana   maria   dela cruz ")).toBe("AC");
        expect(getInitials("owner")).toBe("O");
    });

    it("falls back when there is no name", () => {
        expect(getInitials("")).toBe("A");
        expect(getInitials("   ")).toBe("A");
        expect(getInitials(undefined, "x")).toBe("X");
    });

    it("keeps characters outside basic Latin whole", () => {
        expect(getInitials("😀 Ñandú")).toBe("😀Ñ");
    });
});
