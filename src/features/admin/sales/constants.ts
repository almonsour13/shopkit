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

export const SALE_STATUS_STYLES: Record<SaleState, string> = {
    COMPLETED: "bg-primary",
    RETURNED: "bg-muted-foreground",
    VOIDED: "bg-muted",
};

// What each state means, shown at the top of the sale page.
export const SALE_STATE_HINTS: Record<SaleState, string> = {
    COMPLETED: "This sale counts toward your revenue and profit.",
    RETURNED:
        "The customer brought the items back. Stock was put back and the sale no longer counts toward revenue.",
    VOIDED: "This sale was voided. Stock was put back and it no longer counts toward revenue.",
};

// Void and return only exist for in-store sales. Without this note an online
// sale just shows no buttons and the admin cannot tell why.
export const ONLINE_SALE_ACTIONS_NOTE =
    "Online sales can't be voided or returned from here. Only in-store (POS) sales can.";

export const SALE_ACTIONS: Record<
    SaleAction,
    { label: string; destructive: boolean }
> = {
    RETURN: { label: "Return items", destructive: false },
    VOID: { label: "Void sale", destructive: true },
};

// Button order in the hero: the less drastic action first.
export const SALE_ACTION_ORDER: SaleAction[] = ["RETURN", "VOID"];
