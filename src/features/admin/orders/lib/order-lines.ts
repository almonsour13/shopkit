import type { Product } from "@/shared/types";

export type PricedLine = {
    unitPrice: number;
    quantity: number;
};

export const MAX_LINE_QUANTITY = 99;

/** Most of a product one order can hold: limited by stock and by the API cap. */
export const maxLineQuantity = (product: Pick<Product, "stocks">) =>
    Math.max(0, Math.min(product.stocks, MAX_LINE_QUANTITY));

/** Line total in pesos, rounded per cent so 3 x 19.99 is exactly 59.97. */
export const lineTotalFromPrice = (unitPrice: number, quantity: number) =>
    (Math.round(unitPrice * 100) * quantity) / 100;

export function summarizeLines(lines: PricedLine[]) {
    const totalCents = lines.reduce(
        (sum, line) => sum + Math.round(line.unitPrice * 100) * line.quantity,
        0,
    );

    return {
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
        total: totalCents / 100,
        items: lines.length,
    };
}
