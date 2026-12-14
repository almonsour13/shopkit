export const ORDER_STATUSES = [
    "PENDING",
    "APPROVED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
