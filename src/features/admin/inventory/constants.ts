import type { StockState } from "@/shared/types/stock-state";
import type { InventoryFilter } from "@/features/admin/inventory/types";

export { getStockState, STOCK_STATE_STYLES } from "@/shared/lib/stock-state";
export type { StockState } from "@/shared/types/stock-state";

export const SUMMARY_CARDS: {
    key: InventoryFilter;
    label: string;
    state?: StockState;
}[] = [
    { key: "all", label: "Total products", state: "ok" },
    { key: "attention", label: "Needs attention", state: "low" },
    { key: "low", label: "Low stock", state: "low" },
    { key: "out", label: "Out of stock", state: "out" },
];

export { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";
export type { StockMovementType } from "@/shared/types/stock-movement";

export const STOCK_MOVEMENT_TYPES = [
    "RESTOCK",
    "SALE",
    "ADJUSTMENT",
    "RETURN",
] as const;
