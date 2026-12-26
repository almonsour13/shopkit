export const ORDER_STATUSES = [
    "PENDING",
    "APPROVED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
    "VOIDED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SOURCE_LABELS = {
    ONLINE: "Online",
    WALK_IN: "Walk-in",
} as const;

export type OrderSource = keyof typeof ORDER_SOURCE_LABELS;

export const PAYMENT_METHOD_LABELS = {
    CASH: "Cash",
    EWALLET: "E-wallet",
    CARD: "Card",
    OTHER: "Other",
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHOD_LABELS;

export const PAYMENT_METHODS = Object.keys(
    PAYMENT_METHOD_LABELS,
) as PaymentMethod[];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    COMPLETED: "Completed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    VOIDED: "Voided",
};

// Shown under the status on the order page, so nobody has to guess what a
// status means or whether stock has moved.
export const ORDER_STATUS_HINTS: Record<OrderStatus, string> = {
    PENDING:
        "Waiting for your review. Stock is not deducted until you approve it.",
    APPROVED:
        "Stock has been deducted. Mark it completed once the customer has paid and received the order.",
    COMPLETED:
        "The sale is recorded. If something went wrong, void or return it from Sales.",
    REJECTED: "Declined. Stock was never deducted.",
    CANCELLED: "Cancelled before approval. Stock was never deducted.",
    VOIDED: "Cancelled after completion. The stock was put back.",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
    PENDING: "bg-secondary",
    APPROVED: "bg-primary/50",
    COMPLETED: "bg-primary",
    REJECTED: "bg-destructive",
    CANCELLED: "bg-muted text-muted-foreground",
    // outlined, so it reads differently from Rejected
    VOIDED: "bg-muted text-foreground",
};

// Moves the plain status route may make. VOIDED is deliberately not a target
// here: a void also returns stock and writes an audit event, so it goes
// through the dedicated void action on the sales pages, never through this map.
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ["APPROVED", "REJECTED", "CANCELLED"],
    APPROVED: ["COMPLETED"],
    COMPLETED: [],
    REJECTED: [],
    CANCELLED: [],
    VOIDED: [],
};

// Items and customer details can only change before the order is reviewed.
export const ORDER_EDITABLE_STATUSES: OrderStatus[] = ["PENDING"];

export const isOrderEditable = (status: OrderStatus) =>
    ORDER_EDITABLE_STATUSES.includes(status);

// Statuses a sale can be voided or returned from. The sales action reads this
// list, so the rule lives in one place. CHANGED: was ["APPROVED", "COMPLETED"],
// which the action never honored (it only accepted COMPLETED).
export const VOIDABLE_STATUSES: OrderStatus[] = ["COMPLETED"];

export const ORDER_ACTIONS: Partial<
    Record<
        OrderStatus,
        {
            label: string;
            title: string;
            description: string;
            confirm: string;
            destructive: boolean;
        }
    >
> = {
    APPROVED: {
        label: "Approve",
        title: "Approve this order?",
        description:
            "Stock will be reduced for every item and a sale is recorded in each product's stock history.",
        confirm: "Approve order",
        destructive: false,
    },
    REJECTED: {
        label: "Reject",
        title: "Reject this order?",
        description:
            "Use this when you can't or won't supply the order, for example when an item is unavailable. The order is closed and stock is not changed.",
        confirm: "Reject order",
        destructive: true,
    },
    CANCELLED: {
        label: "Cancel order",
        title: "Cancel this order?",
        description:
            "Use this when the customer no longer wants the order. It is closed before approval and stock is not changed.",
        confirm: "Cancel order",
        destructive: true,
    },
    COMPLETED: {
        label: "Mark as completed",
        title: "Mark as completed?",
        description: "Confirm the order was handed over or delivered.",
        confirm: "Mark completed",
        destructive: false,
    },
    // Shown by the void dialog on the sales pages.
    VOIDED: {
        label: "Void sale",
        title: "Void this sale?",
        description:
            "Stock is put back for every item and shown as an Adjustment in each product's stock history. The sale no longer counts toward revenue. This can't be undone.",
        confirm: "Void sale",
        destructive: true,
    },
};

// Denser than the storefront grid so more products fit on screen at the
// counter. lg drops to two columns because the order panel takes a third of
// the width there. Shared with the edit page skeleton so loading matches.
export const ORDER_PICKER_GRID =
    "grid grid-cols-2 gap-x-2 md:gap-x-4 gap-y-2 md:gap-y-4 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4";

export const ORDER_STATUS_BAR: Record<OrderStatus, string> = {
    PENDING: "bg-secondary",
    APPROVED: "bg-primary/70",
    COMPLETED: "bg-primary",
    REJECTED: "bg-destructive",
    CANCELLED: "bg-muted-foreground/40",
    VOIDED: "bg-destructive/40",
};
