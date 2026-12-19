import { describe, expect, it } from "vitest";

import { ORDER_ACTIONS } from "@/features/admin/orders/constants";
import {
    ONLINE_SALE_ACTIONS_NOTE,
    SALE_STATE_HINTS,
    SALE_STATE_LABELS,
} from "@/features/admin/sales/constants";
import { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";

// The words an admin reads must match what the app does. These tests tie the
// copy to the real labels, so a later change cannot leave the text describing
// something that no longer exists.
describe("order action wording", () => {
    it("tells Reject and Cancel apart and says neither moves stock", () => {
        const reject = ORDER_ACTIONS.REJECTED!.description;
        const cancel = ORDER_ACTIONS.CANCELLED!.description;

        expect(reject).not.toBe(cancel);
        expect(reject).toMatch(/can't or won't supply|unavailable/i);
        expect(cancel).toMatch(/customer no longer wants/i);
        expect(reject).toMatch(/stock is not changed/i);
        expect(cancel).toMatch(/stock is not changed/i);
    });

    it("names the stock history label a void really produces", () => {
        // A void is recorded as an adjustment, so the dialog must say that and
        // not call it a return.
        expect(STOCK_MOVEMENT_LABELS.ADJUSTMENT).toBe("Adjustment");
        expect(ORDER_ACTIONS.VOIDED!.description).toContain(
            STOCK_MOVEMENT_LABELS.ADJUSTMENT,
        );
        expect(ORDER_ACTIONS.VOIDED!.description).not.toMatch(
            /a return is recorded/i,
        );
    });
});

describe("sale state guidance", () => {
    const states = Object.keys(SALE_STATE_LABELS) as Array<
        keyof typeof SALE_STATE_LABELS
    >;

    it("explains every sale state", () => {
        for (const state of states) {
            expect(SALE_STATE_HINTS[state], state).toBeTruthy();
        }
    });

    it("says which states no longer count toward revenue", () => {
        expect(SALE_STATE_HINTS.RETURNED).toMatch(/no longer counts toward revenue/);
        expect(SALE_STATE_HINTS.VOIDED).toMatch(/no longer counts toward revenue/);
        expect(SALE_STATE_HINTS.COMPLETED).toMatch(/counts toward/);
    });

    it("explains why online sales have no void or return buttons", () => {
        expect(ONLINE_SALE_ACTIONS_NOTE).toMatch(/online/i);
        expect(ONLINE_SALE_ACTIONS_NOTE).toMatch(/POS|in-store/i);
    });
});
