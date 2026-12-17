import type { OrderStatus } from "@/generated/prisma/client";

/**
 * Orders that count towards revenue, trends and best sellers: approved or
 * completed, and not returned. Every query that sums or ranks sales must use
 * this so a returned order is never counted in one place and missed in another.
 *
 * It returns a new object each call because Prisma may keep a reference to the
 * array it is given.
 */
export const countedOrderWhere = () => ({
    status: { in: ["APPROVED", "COMPLETED"] as OrderStatus[] },
    returnedAt: null,
});

/** Approved or completed orders that were later returned (subtracted from revenue). */
export const returnedOrderWhere = () => ({
    status: { in: ["APPROVED", "COMPLETED"] as OrderStatus[] },
    returnedAt: { not: null },
});
