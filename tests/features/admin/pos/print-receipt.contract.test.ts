import { describe, expect, it } from "vitest";

import type { SaleReceipt } from "@/features/admin/pos/lib/pos-receipt";
import {
    buildReceiptHtml,
    escapeHtml,
} from "@/features/admin/pos/lib/print-receipt";

const receipt = (overrides: Partial<SaleReceipt> = {}): SaleReceipt => ({
    storeName: "Test Store",
    number: 1043,
    dateLabel: "Dec 18, 2026, 3:42 PM",
    items: [{ name: "Desk lamp", quantity: 1, unitPrice: 100, total: 200 }],
    total: 200,
    customerName: "Ana",
    paymentMethod: "CASH",
    cashReceived: 500,
    change: 300,
    ...overrides,
    paymentMethod: overrides.paymentMethod ?? "CASH",
});

describe("printable receipt", () => {
    it("escapes HTML in every text field", () => {
        expect(escapeHtml(`<b>"A&B"</b>'`)).toBe(
            "&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;&#39;",
        );

        const html = buildReceiptHtml(
            receipt({
                storeName: "<img src=x onerror=alert(1)>",
                customerName: "<script>alert(1)</script>",
                items: [
                    {
                        name: "</div><script>x</script>",
                        quantity: 1,
                        unitPrice: 1,
                        total: 1,
                    },
                ],
            }),
        );

        expect(html).not.toContain("<script>");
        expect(html).not.toContain("<img");
        expect(html).toContain("&lt;script&gt;");
    });

    it("contains the order, items, total, cash and change", () => {
        const html = buildReceiptHtml(receipt());

        expect(html).toContain("Receipt #1043");
        expect(html).toContain("Desk lamp");
        expect(html).toContain("2 x");
        expect(html).toContain(">Total<");
        expect(html).toContain(">Cash<");
        expect(html).toContain(">Change<");
    });

    it("leaves out customer, cash and change when there are none", () => {
        const html = buildReceiptHtml(
            receipt({ customerName: "", cashReceived: null, change: 0 }),
        );

        expect(html).not.toContain("Customer:");
        // The payment method ("Cash") is still shown; only the tendered-cash
        // and change rows should be omitted when no cash was received.
        expect(html).not.toContain("<span>Cash</span><span>");
        expect(html).not.toContain("<span>Change</span><span>");
    });

    it("sets the paper width from the argument", () => {
        expect(buildReceiptHtml(receipt(), 58)).toContain("size: 58mm auto");
        expect(buildReceiptHtml(receipt())).toContain("size: 80mm auto");
    });
});
