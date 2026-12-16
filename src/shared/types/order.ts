export const ORDER_STATUSES = [
    "PENDING",
    "APPROVED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
    "VOIDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SOURCES = ["ONLINE", "WALK_IN"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];
