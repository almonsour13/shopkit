import type { StockMovementType } from "@/shared/types/stock-movement";

export const STOCK_MOVEMENT_LABELS: Record<StockMovementType, string> = {
    RESTOCK: "Restock",
    ADJUSTMENT: "Adjustment",
    SALE: "Sale",
    RETURN: "Return",
};
