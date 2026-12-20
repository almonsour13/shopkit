import { recordAudit } from "@/features/admin/audit-log/server";
import { updateOrderSchema } from "@/features/admin/orders/schema";
import {
    getAdminOrderDetails,
    OrderEditError,
    updatePendingOrder,
} from "@/features/admin/orders/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const parseOrderNumber = (raw: string) => {
    const number = Number(raw);
    return Number.isInteger(number) && number >= 1 && number <= 2_147_483_647
        ? number
        : null;
};

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const log = logger.child({ route: "GET /api/admin/orders/:number" });
    const access = await requirePermission("orders.view");
    if (!access.ok) return access.response;

    const number = parseOrderNumber((await params).number);
    if (!number) return json({ message: "Order not found" }, 404);

    try {
        const order = await getAdminOrderDetails(number);
        if (!order) return json({ message: "Order not found" }, 404);
        return json(order);
    } catch (error) {
        log.error("Failed to load order", { error, orderNumber: number });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const log = logger.child({ route: "PATCH /api/admin/orders/:number" });
    const access = await requirePermission("orders.manage");
    if (!access.ok) return access.response;

    const number = parseOrderNumber((await params).number);
    if (!number) return json({ message: "Order not found" }, 404);

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return json({ message: "Invalid JSON body" }, 400);
    }

    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid order data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            400,
        );
    }

    try {
        await updatePendingOrder(number, parsed.data);
        const order = await getAdminOrderDetails(number);
        if (!order) return json({ message: "Order not found" }, 404);

        await recordAudit(prisma, access.admin, {
            action: "order.edited",
            entityType: "Order",
            entityId: String(order.id),
            summary: `Edited order #${number}`,
            metadata: {
                orderNumber: number,
                itemCount: parsed.data.items.length,
            },
        });

        log.info("Order updated", {
            orderNumber: number,
            itemCount: parsed.data.items.length,
        });
        return json(order);
    } catch (error) {
        if (error instanceof OrderEditError) {
            log.warn("Order update rejected", {
                orderNumber: number,
                reason: error.message,
            });
            return json({ message: error.message }, error.status);
        }
        log.error("Failed to update order", { error, orderNumber: number });
        return json({ message: "Something went wrong" }, 500);
    }
}
