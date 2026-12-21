import type { AuditAction } from "@/features/admin/audit-log/constants";
import { recordAudit } from "@/features/admin/audit-log/server";
import {
    ORDER_STATUSES,
    ORDER_TRANSITIONS,
} from "@/features/admin/orders/constants";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client"; // adjust to your generator output
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

class HttpError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
    }
}

const bodySchema = z.object({
    status: z.enum(ORDER_STATUSES),
    rejectionReason: z.string().trim().max(300).optional(),
});

const ORDER_AUDIT: Partial<
    Record<(typeof ORDER_STATUSES)[number], { action: AuditAction; label: string }>
> = {
    APPROVED: { action: "order.approved", label: "Approved" },
    REJECTED: { action: "order.rejected", label: "Rejected" },
    COMPLETED: { action: "order.completed", label: "Completed" },
    CANCELLED: { action: "order.cancelled", label: "Cancelled" },
};

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const log = logger.child({ route: "PATCH /api/admin/orders/:number/status" });
    const access = await requirePermission("orders.manage");
    if (!access.ok) return access.response;

    const number = Number((await params).number);
    if (!Number.isInteger(number) || number < 1 || number > 2_147_483_647) {
        return json({ message: "Order not found" }, 404);
    }

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ message: "Invalid status" }, 400);
    const { status: target, rejectionReason } = parsed.data;

    const reviewerId = access.admin.id;

    try {
        const result = await prisma.$transaction(async (tx) => {
            const order = await tx.order.findUnique({
                where: { number },
                select: {
                    id: true,
                    status: true,
                    updatedAt: true,
                    items: {
                        select: {
                            productId: true,
                            variantId: true,
                            variantLabel: true,
                            productName: true,
                            quantity: true,
                        },
                    },
                },
            });
            if (!order) throw new HttpError(404, "Order not found");

            if (!ORDER_TRANSITIONS[order.status].includes(target)) {
                throw new HttpError(
                    409,
                    `An order can't go from ${order.status} to ${target}`,
                );
            }

            // Only approve/reject are reviews. The status and updatedAt in `where`
            // make this fail if someone else changed the order after it was read
            // above, including editing its items, so stock is never deducted for
            // items that are out of date.
            const isReview = target === "APPROVED" || target === "REJECTED";
            const { count } = await tx.order.updateMany({
                where: {
                    id: order.id,
                    status: order.status,
                    updatedAt: order.updatedAt,
                },
                data: {
                    status: target,
                    ...(isReview && {
                        reviewedById: reviewerId,
                        reviewedAt: new Date(),
                    }),
                    ...(target === "REJECTED" && {
                        rejectionReason: rejectionReason?.trim() || null,
                    }),
                    ...(target === "COMPLETED" && {
                        completedAt: new Date(),
                    }),
                    ...(target === "CANCELLED" && {
                        cancelledAt: new Date(),
                    }),
                },
            });
            if (count === 0) {
                throw new HttpError(
                    409,
                    "This order was just changed by someone else. Refresh and try again.",
                );
            }

            if (target === "APPROVED") {
                // same lock order for every approval, so two orders can't deadlock
                const items = [...order.items].sort((a, b) =>
                    (a.variantId ?? "").localeCompare(b.variantId ?? ""),
                );

                for (const item of items) {
                    const lineName =
                        item.variantLabel && item.variantLabel !== "Default"
                            ? `${item.productName} (${item.variantLabel})`
                            : item.productName;
                    if (!item.variantId) {
                        throw new HttpError(409, `${lineName} no longer exists`);
                    }
                    try {
                        // atomic: only succeeds while enough stock remains
                        const updated = await tx.productVariant.update({
                            where: {
                                id: item.variantId,
                                stocks: { gte: item.quantity },
                            },
                            data: { stocks: { decrement: item.quantity } },
                            select: { stocks: true },
                        });

                        await tx.stockMovement.create({
                            data: {
                                variantId: item.variantId,
                                type: "SALE",
                                delta: -item.quantity,
                                stockAfter: updated.stocks,
                                note: `Order #${number}`,
                                // Link the stock audit entry to its order, matching walk-in sales.
                                orderId: order.id,
                                createdById: reviewerId,
                            },
                        });
                    } catch (e) {
                        if (
                            e instanceof Prisma.PrismaClientKnownRequestError &&
                            e.code === "P2025"
                        ) {
                            throw new HttpError(
                                409,
                                `Not enough stock for ${lineName}`,
                            );
                        }
                        throw e;
                    }
                }
            }

            const audit = ORDER_AUDIT[target];
            if (audit) {
                const reason = rejectionReason?.trim();
                await recordAudit(tx, access.admin, {
                    action: audit.action,
                    entityType: "Order",
                    entityId: order.id,
                    summary: `${audit.label} order #${number}`,
                    metadata: {
                        orderNumber: number,
                        from: order.status,
                        to: target,
                        ...(target === "REJECTED" && reason ? { reason } : {}),
                    },
                });
            }

            return { number, status: target };
        });

        log.info("Order status updated", {
            orderNumber: result.number,
            status: result.status,
        });
        return json(result);
    } catch (e) {
        if (e instanceof HttpError) {
            log.warn("Order status update rejected", {
                orderNumber: number,
                status: target,
                reason: e.message,
            });
            return json({ message: e.message }, e.status);
        }
        log.error("Failed to update order status", {
            error: e,
            orderNumber: number,
            status: target,
        });
        return json({ message: "Something went wrong" }, 500);
    }
}
