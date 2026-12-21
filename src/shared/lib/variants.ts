export const DEFAULT_VARIANT_LABEL = "Default";

export type VariantOptions = Record<string, string>;

export interface VariantLike {
    options?: unknown;
    price: number;
    stocks: number;
    isActive?: boolean;
    deletedAt?: string | Date | null;
}

/** Turns stored JSON options into a clean `{ name: value }` map, or null. */
export function parseVariantOptions(value: unknown): VariantOptions | null {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;

    const entries = Object.entries(value as Record<string, unknown>)
        .map(([name, optionValue]) => [name.trim(), String(optionValue ?? "").trim()])
        .filter(([name, optionValue]) => name.length > 0 && optionValue.length > 0)
        .sort(([a], [b]) => a.localeCompare(b));

    return entries.length > 0 ? Object.fromEntries(entries) : null;
}

/** Canonical key for a combination, so "Size L · Blue" can't be added twice. */
export function variantCombinationKey(options: VariantOptions | null): string | null {
    if (!options) return null;
    const entries = Object.entries(options).sort(([a], [b]) => a.localeCompare(b));
    return entries.length > 0
        ? entries.map(([name, value]) => `${name}:${value}`).join("|")
        : null;
}

/** Customer-facing label, e.g. "Medium · Black". */
export function buildVariantLabel(options: VariantOptions | null): string {
    if (!options) return DEFAULT_VARIANT_LABEL;
    const values = Object.entries(options)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([, value]) => value);
    return values.length > 0 ? values.join(" · ") : DEFAULT_VARIANT_LABEL;
}

/** A plain product has exactly one variant with no options. */
export function isDefaultVariant(variant: { label: string; options?: unknown }): boolean {
    return (
        variant.label === DEFAULT_VARIANT_LABEL &&
        parseVariantOptions(variant.options) === null
    );
}

export function isPurchasableVariant(variant: {
    isActive?: boolean;
    deletedAt?: string | Date | null;
}): boolean {
    return variant.isActive !== false && !variant.deletedAt;
}

export function isVariantInStock(variant: { stocks: number }): boolean {
    return variant.stocks > 0;
}

/** Unique key for a product option row in pickers (one row per variant). */
export function orderOptionKey(item: {
    id: string;
    variantId?: string | null;
}): string {
    return item.variantId ? `${item.id}:${item.variantId}` : item.id;
}

/** Lowest price among the variants a customer can currently buy. */
export function lowestVariantPrice(variants: VariantLike[]): number | null {
    const prices = variants
        .filter(isPurchasableVariant)
        .map((variant) => variant.price);
    return prices.length > 0 ? Math.min(...prices) : null;
}

/** Total sellable stock across all active variants. */
export function totalVariantStock(variants: VariantLike[]): number {
    return variants
        .filter(isPurchasableVariant)
        .reduce((sum, variant) => sum + variant.stocks, 0);
}
