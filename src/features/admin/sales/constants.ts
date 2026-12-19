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

export const SALE_ACTIONS: Record<
    SaleAction,
    { label: string; destructive: boolean }
> = {
    RETURN: { label: "Return items", destructive: false },
    VOID: { label: "Void sale", destructive: true },
};

// Button order in the hero: the less drastic action first.
export const SALE_ACTION_ORDER: SaleAction[] = ["RETURN", "VOID"];
