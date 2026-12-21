import type { OrderLine } from "@/features/order/store/order-store";

/** What the server says about a product right now. */
export type FreshProduct = {
    id: string;
    name: string;
    price: number | string;
    stocks: number;
};

export type CheckoutLine = {
    id: string;
    name: string;
    price: number;
    quantity: number;
};

export type ReconcileResult = {
    /** The order as it can be sent, using current names and prices. */
    items: CheckoutLine[];
    /** The cart lines to save, refreshed with current prices and stock. */
    lines: OrderLine[];
    removed: string[];
    limited: string[];
    repriced: string[];
    /** True when the shopper has to look at the order again before sending. */
    needsReview: boolean;
    /** True when the saved cart differs from the fresh data and should be updated. */
    stale: boolean;
};

const cents = (value: number | string) => Math.round(Number(value) * 100);

/**
 * Compares the cart saved in the browser with the current products.
 *
 * A cart can sit for days, so prices, stock or availability may have changed.
 * Anything that changed is reported, so the shopper never sends an order whose
 * total differs from what they were looking at.
 */
export function reconcileOrder(
    lines: OrderLine[],
    freshProducts: FreshProduct[],
): ReconcileResult {
    const fresh = new Map(freshProducts.map((product) => [product.id, product]));
    const result: ReconcileResult = {
        items: [],
        lines: [],
        removed: [],
        limited: [],
        repriced: [],
        needsReview: false,
        stale: false,
    };

    for (const { product, quantity } of lines) {
        const latest = fresh.get(product.id);
        if (!latest || latest.stocks <= 0) {
            result.removed.push(product.name);
            continue;
        }

        const availableQuantity = Math.min(quantity, latest.stocks);
        if (availableQuantity !== quantity) result.limited.push(latest.name);
        if (cents(latest.price) !== cents(product.price)) {
            result.repriced.push(latest.name);
        }

        const price = Number(latest.price);
        if (
            latest.name !== product.name ||
            latest.stocks !== product.stocks ||
            cents(price) !== cents(product.price) ||
            availableQuantity !== quantity
        ) {
            result.stale = true;
        }

        result.items.push({
            id: latest.id,
            name: latest.name,
            price,
            quantity: availableQuantity,
        });
        result.lines.push({
            product: {
                ...product,
                name: latest.name,
                price,
                stocks: latest.stocks,
            },
            quantity: availableQuantity,
        });
    }

    result.needsReview =
        result.removed.length > 0 ||
        result.limited.length > 0 ||
        result.repriced.length > 0;
    result.stale = result.stale || result.removed.length > 0;

    return result;
}
