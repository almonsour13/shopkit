import {
    lineTotalFromPrice,
    maxLineQuantity,
    summarizeLines,
} from "@/features/admin/orders/lib/order-lines";
import { orderOptionKey } from "@/shared/lib/variants";
import type { Product } from "@/shared/types";

// Cart rules live in plain functions so they can be unit tested and shared by
// the hook, the line items and the tiles. Each line is one product variant.

export { maxLineQuantity, orderOptionKey };

export type PosCartLine = {
    /** One sellable row: for multi-variant products this is a single variant. */
    product: Product;
    quantity: number;
};

export function posLineKey(line: Pick<PosCartLine, "product">): string {
    return orderOptionKey(line.product);
}

export function addProduct(lines: PosCartLine[], product: Product) {
    if (product.stocks < 1) return lines;

    const key = orderOptionKey(product);
    const existing = lines.find((line) => posLineKey(line) === key);
    if (!existing) return [...lines, { product, quantity: 1 }];
    if (existing.quantity >= maxLineQuantity(product)) return lines;

    return lines.map((line) =>
        posLineKey(line) === key
            ? {
                  // take the fresh product so stock and price stay current
                  product,
                  quantity: Math.min(line.quantity + 1, maxLineQuantity(product)),
              }
            : line,
    );
}

export function setLineQuantity(
    lines: PosCartLine[],
    lineKey: string,
    nextQuantity: number,
) {
    if (!Number.isFinite(nextQuantity)) return lines;

    return lines.flatMap((line) => {
        if (posLineKey(line) !== lineKey) return [line];
        if (nextQuantity < 1) return []; // zero removes the line
        return [
            {
                ...line,
                quantity: Math.min(
                    Math.floor(nextQuantity),
                    maxLineQuantity(line.product),
                ),
            },
        ];
    });
}

/** Line total in pesos, rounded per cent so 3 x 19.99 is exactly 59.97. */
export const lineTotal = (product: Product, quantity: number) =>
    lineTotalFromPrice(Number(product.price), quantity);

export function summarizeCart(lines: PosCartLine[]) {
    return summarizeLines(
        lines.map((line) => ({
            unitPrice: Number(line.product.price),
            quantity: line.quantity,
        })),
    );
}
