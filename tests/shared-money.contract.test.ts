import { describe, expect, it } from "vitest";

import { lineAmount, sumAmounts } from "@/shared/lib/money";

describe("storefront money helpers", () => {
    it("multiplies a price by a quantity without float drift", () => {
        expect(lineAmount(19.99, 3)).toBe(59.97);
        expect(lineAmount(0.1, 3)).toBe(0.3);
        expect(lineAmount("35.50", 2)).toBe(71);
    });

    it("adds amounts as cents", () => {
        expect(sumAmounts([0.1, 0.2])).toBe(0.3);
        expect(sumAmounts([59.97, 35.5, 120])).toBe(215.47);
        expect(sumAmounts([])).toBe(0);
    });
});
