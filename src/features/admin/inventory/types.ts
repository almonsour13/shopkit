export const INVENTORY_FILTERS = ["attention", "out", "low", "all"] as const;
export type InventoryFilter = (typeof INVENTORY_FILTERS)[number];

export type InventoryItem = {
    id: string;
    slug: string;
    name: string;
    sku: string;
    stocks: number;
    lowStockAt: number;
    status: "ACTIVE" | "DRAFT" | "ARCHIVED";
    category: { name: string } | null;
    images: { url: string }[];
};
