import {
    PAYMENT_METHOD_LABELS,
    type PaymentMethod,
} from "@/features/admin/orders/constants";
import { formatMoney } from "@/shared/lib/format";

// New: what the success dialog needs to show and copy a receipt. Items are a
// snapshot taken when the sale was recorded, so later stock or price edits
// can't change what the cashier sees.
export type SaleReceiptItem = {
    name: string;
    quantity: number;
    unitPrice: number;
    total: number;
};

export type SaleReceipt = {
    storeName: string;
    number: number;
    /** Already formatted for display, for example "Dec 18, 2026, 3:42 PM". */
    dateLabel: string;
    items: SaleReceiptItem[];
    total: number;
    customerName?: string;
    paymentMethod: PaymentMethod;
    cashReceived: number | null;
    change: number;
};

/** Plain-text receipt that can be pasted into Messenger, SMS or a note. */
export function buildReceiptText(receipt: SaleReceipt): string {
    const lines = [
        receipt.storeName,
        `Receipt #${receipt.number}`,
        receipt.dateLabel,
    ];
    if (receipt.customerName?.trim()) {
        lines.push(`Customer: ${receipt.customerName.trim()}`);
    }

    lines.push("");
    for (const item of receipt.items) {
        lines.push(
            `${item.quantity} x ${item.name} @ ${formatMoney(item.unitPrice)} = ${formatMoney(item.total)}`,
        );
    }

    lines.push("", `Total: ${formatMoney(receipt.total)}`);
    lines.push(`Payment: ${PAYMENT_METHOD_LABELS[receipt.paymentMethod]}`);
    if (receipt.cashReceived !== null) {
        lines.push(`Cash: ${formatMoney(receipt.cashReceived)}`);
        if (receipt.change > 0) lines.push(`Change: ${formatMoney(receipt.change)}`);
    }
    lines.push("", "Thank you!");

    return lines.join("\n");
}
