export const INVENTORY_FILTERS = ["attention", "out", "low", "all"] as const;
export type InventoryFilter = (typeof INVENTORY_FILTERS)[number];

/** One inventory row: a single variant of a product. */
export type InventoryItem = {
    /** Variant id, unique per row. */
    id: string;
    productId: string;
    variantId: string;
    slug: string;
    name: string;
    variantLabel: string;
    options: Record<string, string> | null;
    sku: string;
    stocks: number;
    lowStockAt: number;
    isActive: boolean;
    status: "ACTIVE" | "DRAFT" | "ARCHIVED";
    category: { name: string } | null;
    images: { url: string }[];
};
