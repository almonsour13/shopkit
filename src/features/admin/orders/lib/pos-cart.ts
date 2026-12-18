import type { Product } from "@/shared/types";

// New: cart rules live in plain functions so they can be unit tested and
// shared by the hook, the line items and the tiles.

export const MAX_LINE_QUANTITY = 99;

export type PosCartLine = {
    product: Product;
    quantity: number;
};

/** Most of a product one sale can hold: limited by stock and by the API cap. */
export const maxLineQuantity = (product: Product) =>
    Math.max(0, Math.min(product.stocks, MAX_LINE_QUANTITY));

export function addProduct(lines: PosCartLine[], product: Product) {
    if (product.stocks < 1) return lines;

    const existing = lines.find((line) => line.product.id === product.id);
    if (!existing) return [...lines, { product, quantity: 1 }];
    if (existing.quantity >= maxLineQuantity(product)) return lines;

    return lines.map((line) =>
        line.product.id === product.id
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
    productId: string,
    nextQuantity: number,
) {
    if (!Number.isFinite(nextQuantity)) return lines;

    return lines.flatMap((line) => {
        if (line.product.id !== productId) return [line];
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
    (Math.round(Number(product.price) * 100) * quantity) / 100;

export function summarizeCart(lines: PosCartLine[]) {
    const totalCents = lines.reduce(
        (sum, line) =>
            sum + Math.round(Number(line.product.price) * 100) * line.quantity,
        0,
    );

    return {
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
        total: totalCents / 100,
        items: lines.length,
    };
}
