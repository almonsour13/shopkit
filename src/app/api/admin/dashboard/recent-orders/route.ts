import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/dashboard/recent-orders" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    try {
        const [recentOrders, pendingOrders] = await Promise.all([
            prisma.order.findMany({
                // Pending orders are listed in the review queue instead.
                where: { status: { not: "PENDING" } },
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                take: 5,
                select: {
                    id: true,
                    number: true,
                    status: true,
                    total: true,
                    createdAt: true,
                },
            }),
            prisma.order.findMany({
                where: { status: "PENDING" },
                orderBy: [{ createdAt: "asc" }, { id: "asc" }],
                take: 5,
                select: {
                    id: true,
                    number: true,
                    total: true,
                    createdAt: true,
                },
            }),
        ]);

        const serializeOrder = <T extends { total: unknown }>(order: T) => ({
            ...order,
            total: Number(order.total),
        });

        return json(
            {
                recentOrders: recentOrders.map(serializeOrder),
                pendingOrders: pendingOrders.map(serializeOrder),
            },
            { headers: NO_STORE },
        );
    } catch (e) {
        log.error("Failed to load recent orders", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
