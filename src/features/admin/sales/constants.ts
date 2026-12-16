import { ORDER_STATUS_STYLES } from "@/features/admin/orders/constants";
import type { SaleAction, SaleState } from "@/features/admin/sales/types";

export const SALE_STATE_LABELS: Record<SaleState, string> = {
    COMPLETED: "Completed",
    RETURNED: "Returned",
    VOIDED: "Voided",
};

export const SALE_STATE_BADGE_VARIANT: Record<
    SaleState,
    "secondary" | "outline" | "destructive"
> = {
    COMPLETED: "secondary",
    RETURNED: "outline",
    VOIDED: "destructive",
};

// Colors for the badge on the sale page, shared with the order statuses.
export const SALE_STATE_STYLES: Record<SaleState, string> = {
    COMPLETED: ORDER_STATUS_STYLES.COMPLETED,
    RETURNED: "bg-muted text-muted-foreground",
    VOIDED: ORDER_STATUS_STYLES.VOIDED,
};

export const SALE_ACTIONS: Record<
    SaleAction,
    { label: string; destructive: boolean }
> = {
    RETURN: { label: "Return items", destructive: false },
    VOID: { label: "Void sale", destructive: true },
};

// Button order in the hero: the less drastic action first.
export const SALE_ACTION_ORDER: SaleAction[] = ["RETURN", "VOID"];
