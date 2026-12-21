import type { OrderLine } from "@/features/order/store/order-store";
import {
    orderLineKey,
    orderLinePrice,
} from "@/features/order/store/order-store";

/** What the server says about a product (variant) right now. */
export type FreshProduct = {
    id: string;
    /** Resolved variant id; null when the product has no variant. */
    variantId: string | null;
    variantLabel?: string | null;
    name: string;
    price: number | string;
    stocks: number;
    /** false when the product or variant can no longer be bought. */
    available?: boolean;
};

export type CheckoutLine = {
    key: string;
    id: string;
    variantId: string | null;
    variantLabel: string | null;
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

/** "Product (Variant)" for customer-facing change warnings. */
export function lineDisplayName(
    name: string,
    variantLabel?: string | null,
): string {
    return variantLabel && variantLabel !== "Default"
        ? `${name} (${variantLabel})`
        : name;
}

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
    const byKey = new Map(
        freshProducts.map((product) => [
            `${product.id}:${product.variantId ?? ""}`,
            product,
        ]),
    );
    const byProductId = new Map(
        freshProducts.map((product) => [product.id, product]),
    );

    const result: ReconcileResult = {
        items: [],
        lines: [],
        removed: [],
        limited: [],
        repriced: [],
        needsReview: false,
        stale: false,
    };

    for (const line of lines) {
        const key = orderLineKey(line);
        // Plain products may come back with their default variant resolved.
        const latest =
            byKey.get(key) ??
            (line.variant ? undefined : byProductId.get(line.product.id));
        const label =
            latest?.variantLabel ?? line.variant?.label ?? null;
        const displayName = lineDisplayName(
            latest?.name ?? line.product.name,
            label,
        );

        if (!latest || latest.available === false || latest.stocks <= 0) {
            result.removed.push(displayName);
            continue;
        }

        const availableQuantity = Math.min(line.quantity, latest.stocks);
        if (availableQuantity !== line.quantity) result.limited.push(displayName);

        const currentPrice = orderLinePrice(line);
        const price = Number(latest.price);
        if (cents(price) !== cents(currentPrice)) {
            result.repriced.push(displayName);
        }

        const latestLabel = latest.variantLabel ?? line.variant?.label ?? null;
        const nextVariant = line.variant
            ? {
                  ...line.variant,
                  id: latest.variantId ?? line.variant.id,
                  label: latestLabel ?? line.variant.label,
                  price,
                  stocks: latest.stocks,
              }
            : null;
        const nextProduct = line.variant
            ? { ...line.product, name: latest.name }
            : {
                  ...line.product,
                  name: latest.name,
                  price,
                  stocks: latest.stocks,
              };

        const previousStocks = line.variant
            ? line.variant.stocks
            : line.product.stocks;
        if (
            latest.name !== line.product.name ||
            latest.stocks !== previousStocks ||
            cents(price) !== cents(currentPrice) ||
            (latestLabel ?? null) !== (line.variant?.label ?? null) ||
            availableQuantity !== line.quantity
        ) {
            result.stale = true;
        }

        const nextLine: OrderLine = {
            product: nextProduct,
            variant: nextVariant,
            quantity: availableQuantity,
        };

        result.items.push({
            key,
            id: latest.id,
            variantId: latest.variantId ?? line.variant?.id ?? null,
            variantLabel: latestLabel,
            name: latest.name,
            price,
            quantity: availableQuantity,
        });
        result.lines.push(nextLine);
    }

    result.needsReview =
        result.removed.length > 0 ||
        result.limited.length > 0 ||
        result.repriced.length > 0;
    result.stale = result.stale || result.removed.length > 0;

    return result;
}
