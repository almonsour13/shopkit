export const ORDER_STATUSES = [
    "PENDING",
    "APPROVED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SOURCE_LABELS = {
    ONLINE: "Online",
    WALK_IN: "Walk-in",
} as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    COMPLETED: "Completed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
    PENDING: "bg-secondary/40 text-secondary-foreground",
    APPROVED: "bg-primary/10 text-primary",
    COMPLETED: "bg-primary/15 text-primary",
    REJECTED: "bg-destructive/15 text-destructive",
    CANCELLED: "bg-muted text-muted-foreground",
};

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ["APPROVED", "REJECTED", "CANCELLED"],
    APPROVED: ["COMPLETED"],
    COMPLETED: [],
    REJECTED: [],
    CANCELLED: [],
};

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
        description: "The order is closed. Stock is not changed.",
        confirm: "Reject order",
        destructive: true,
    },
    CANCELLED: {
        label: "Cancel order",
        title: "Cancel this order?",
        description:
            "The order is cancelled before approval. Stock is not changed.",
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
};
export const ORDER_STATUS_BAR: Record<OrderStatus, string> = {
    PENDING: "bg-secondary",
    APPROVED: "bg-primary/70",
    COMPLETED: "bg-primary",
    REJECTED: "bg-destructive",
    CANCELLED: "bg-muted-foreground/40",
};
