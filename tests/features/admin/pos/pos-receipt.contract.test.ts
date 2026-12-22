import { describe, expect, it } from "vitest";

import {
    buildReceiptText,
    type SaleReceipt,
} from "@/features/admin/pos/lib/pos-receipt";
const receipt = (overrides: Partial<SaleReceipt> = {}): SaleReceipt => ({
    storeName: "Test Store",
    number: 1043,
    dateLabel: "Dec 18, 2026, 3:42 PM",
    items: [
        { name: "Desk lamp", quantity: 2, unitPrice: 100, total: 200 },
        { name: "Notebook", quantity: 1, unitPrice: 35.5, total: 35.5 },
    ],
    total: 235.5,
    customerName: "  Ana  ",
    paymentMethod: "CASH",
    cashReceived: 300,
    change: 64.5,
    ...overrides,
    paymentMethod: overrides.paymentMethod ?? "CASH",
});
describe("POS receipt text", () => {
    it("lists the store, order, customer, every item and the totals", () => {
        const text = buildReceiptText(receipt());
        const lines = text.split("\n");

        expect(lines[0]).toBe("Test Store");
        expect(lines[1]).toBe("Receipt #1043");
        expect(lines[2]).toBe("Dec 18, 2026, 3:42 PM");
        expect(text).toContain("Customer: Ana");
        expect(text).toContain("2 x Desk lamp @");
        expect(text).toContain("1 x Notebook @");
        expect(text).toContain("Total:");
        expect(text).toContain("Cash:");
        expect(text).toContain("Change:");
        expect(text.endsWith("Thank you!")).toBe(true);
    });

    it("leaves out customer, cash and change when there are none", () => {
        const text = buildReceiptText(
            receipt({ customerName: "", cashReceived: null, change: 0 }),
        );

        expect(text).not.toContain("Customer:");
        expect(text).not.toContain("Cash:");
        expect(text).not.toContain("Change:");
    });

    it("shows cash but no change line for an exact payment", () => {
        const text = buildReceiptText(
            receipt({ cashReceived: 235.5, change: 0 }),
        );

        expect(text).toContain("Cash:");
        expect(text).not.toContain("Change:");
    });
});
