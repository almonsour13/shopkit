import { InventoryFilter } from "./hooks/use-admin-inventory";

export type StockState = "out" | "low" | "ok";

export const STOCK_STATE_STYLES: Record<
    StockState,
    {
        label: string | null;
        text: string;
        bgColor: string;
        border: string;
    }
> = {
    out: {
        label: "Out",
        text: "text-destructive",
        bgColor: "bg-destructive",
        border: "border-destructive/40",
    },
    low: {
        label: "Low",
        text: "text-amber-600 dark:text-amber-500",
        bgColor: "bg-amber-500",
        border: "border-amber-500/40",
    },
    ok: {
        label: null,
        text: "", // keeps the default text color
        bgColor: "bg-primary",
        border: "border-border", // neutral, same as a normal border
    },
};

export function getStockState(stocks: number, lowStockAt: number): StockState {
    if (stocks <= 0) return "out";
    if (stocks <= lowStockAt) return "low";
    return "ok";
}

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

export const STOCK_MOVEMENT_LABELS = {
    RESTOCK: "Restock",
    ADJUSTMENT: "Adjustment",
    SALE: "Sale",
    RETURN: "Return",
} as const;

export type StockMovementType = keyof typeof STOCK_MOVEMENT_LABELS;

export const STOCK_MOVEMENT_TYPES = [
    "RESTOCK",
    "SALE",
    "ADJUSTMENT",
    "RETURN",
] as const;
