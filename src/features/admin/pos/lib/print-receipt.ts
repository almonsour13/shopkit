import { PAYMENT_METHOD_LABELS } from "@/features/admin/orders/constants";
import type { SaleReceipt } from "@/features/admin/pos/lib/pos-receipt";
import { formatMoney } from "@/shared/lib/format";

// New, not wired into the UI yet: prints a sale receipt on a receipt (thermal)
// printer or any browser printer. To switch it on, render
// <PosPrintReceiptButton receipt={receipt} /> in the success dialog.
//
// The receipt is printed from a hidden iframe so the admin page, its styles
// and its layout never take part in printing.

/** Paper width. 80 mm is the common roll; use 58 for the narrow one. */
export const RECEIPT_WIDTH_MM = 80;

/** Receipt fields come from the database and the cashier, so they are escaped. */
export function escapeHtml(value: string) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

const row = (left: string, right: string, className = "") =>
    `<div class="row ${className}"><span>${left}</span><span>${right}</span></div>`;

export function buildReceiptHtml(
    receipt: SaleReceipt,
    widthMm: number = RECEIPT_WIDTH_MM,
) {
    const items = receipt.items
        .map(
            (item) => `
        <div class="item">
            <div class="name">${escapeHtml(item.name)}</div>
            ${row(
                `${item.quantity} x ${escapeHtml(formatMoney(item.unitPrice))}`,
                escapeHtml(formatMoney(item.total)),
            )}
        </div>`,
        )
        .join("");

    const customer = receipt.customerName?.trim();
    const payment =
        row("Payment", escapeHtml(PAYMENT_METHOD_LABELS[receipt.paymentMethod])) +
        (receipt.cashReceived === null
            ? ""
            : row("Cash", escapeHtml(formatMoney(receipt.cashReceived))) +
              (receipt.change > 0
                  ? row("Change", escapeHtml(formatMoney(receipt.change)))
                  : ""));

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Receipt #${receipt.number}</title>
<style>
    @page { size: ${widthMm}mm auto; margin: 4mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font: 12px/1.4 "Courier New", monospace; color: #000; }
    .center { text-align: center; }
    .store { font-size: 15px; font-weight: bold; }
    .muted { font-size: 11px; }
    .rule { border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .item { margin-bottom: 4px; }
    .name { word-break: break-word; }
    .total { font-size: 14px; font-weight: bold; }
</style>
</head>
<body>
    <div class="center">
        <div class="store">${escapeHtml(receipt.storeName)}</div>
        <div class="muted">Receipt #${receipt.number}</div>
        <div class="muted">${escapeHtml(receipt.dateLabel)}</div>
        ${customer ? `<div class="muted">Customer: ${escapeHtml(customer)}</div>` : ""}
    </div>
    <div class="rule"></div>
    ${items}
    <div class="rule"></div>
    ${row("Total", escapeHtml(formatMoney(receipt.total)), "total")}
    ${payment}
    <div class="rule"></div>
    <div class="center">Thank you!</div>
</body>
</html>`;
}

/** Opens the browser print dialog for the receipt. Call from a click handler. */
export function printReceipt(
    receipt: SaleReceipt,
    widthMm: number = RECEIPT_WIDTH_MM,
) {
    const frame = document.createElement("iframe");
    // no allow-scripts: the receipt document can't run any code
    frame.setAttribute("sandbox", "allow-modals allow-same-origin");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    Object.assign(frame.style, {
        position: "fixed",
        right: "0",
        bottom: "0",
        width: "0",
        height: "0",
        border: "0",
    });

    const cleanup = () => frame.remove();
    frame.onload = () => {
        const printWindow = frame.contentWindow;
        if (!printWindow) return cleanup();

        printWindow.addEventListener("afterprint", cleanup);
        printWindow.focus();
        printWindow.print();
        // some browsers never fire afterprint
        window.setTimeout(cleanup, 60_000);
    };

    frame.srcdoc = buildReceiptHtml(receipt, widthMm);
    document.body.appendChild(frame);
}
