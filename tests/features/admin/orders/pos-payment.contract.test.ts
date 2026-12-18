import { describe, expect, it } from "vitest";

import {
    canCompleteWithCash,
    evaluateCash,
    parseCash,
    quickCashAmounts,
} from "@/features/admin/orders/lib/pos-payment";

describe("POS cash helpers", () => {
    it("parses typed amounts", () => {
        expect(parseCash("500")).toBe(500);
        expect(parseCash("1,250.50")).toBe(1250.5);
        expect(parseCash("\u20B1 300")).toBe(300);
        expect(parseCash("12.345")).toBeNull();
        expect(parseCash("-5")).toBeNull();
        expect(parseCash("abc")).toBeNull();
    });

    it("works out change, exact amounts and shortfalls without float drift", () => {
        expect(evaluateCash(59.97, "100")).toEqual({
            state: "change",
            received: 100,
            amount: 40.03,
        });
        expect(evaluateCash(59.97, "59.97").state).toBe("exact");
        expect(evaluateCash(59.97, "50")).toEqual({
            state: "short",
            received: 50,
            amount: 9.97,
        });
        expect(evaluateCash(10, "").state).toBe("empty");
        expect(evaluateCash(10, "x").state).toBe("invalid");
    });

    it("only blocks the sale when cash was typed and does not cover the total", () => {
        const allowed = ["", "10", "20"].map((input) =>
            canCompleteWithCash(evaluateCash(10, input)),
        );
        expect(allowed).toEqual([true, true, true]);
        expect(canCompleteWithCash(evaluateCash(10, "5"))).toBe(false);
        expect(canCompleteWithCash(evaluateCash(10, "x"))).toBe(false);
    });

    it("suggests round amounts above the total", () => {
        expect(quickCashAmounts(235)).toEqual([250, 300, 400]);
        expect(quickCashAmounts(100)).toEqual([200, 500, 1000]);
        expect(quickCashAmounts(0)).toEqual([]);
    });
});
