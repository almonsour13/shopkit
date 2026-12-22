import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { returnedOrderWhere } from "@/server/order-filters";
import { recordOwnerWhere } from "@/server/infrastructure/record-scope";
import { NextRequest } from "next/server";

const RANGES = [7, 30, 90];

export async function GET(request: NextRequest) {
    const log = logger.child({ route: "GET /api/admin/dashboard/metrics" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    const rawDays = Number(request.nextUrl.searchParams.get("days"));
    const days = RANGES.includes(rawDays) ? rawDays : 30;
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));
    const until = new Date(since);
    until.setUTCDate(until.getUTCDate() + days);

    // Field reference compares two columns of the same row
    const lowStockAt = prisma.productVariant.fields.lowStockAt;
    const base = { deletedAt: null, product: { deletedAt: null } };

    try {
        const [
            products,
            active,
            categories,
            attention,
            out,
            orderGroups,
            returned,
            pendingOrders,
        ] = await Promise.all([
            prisma.product.count({ where: { deletedAt: null } }),
            prisma.product.count({
                where: { deletedAt: null, status: "ACTIVE" },
            }),
            prisma.category.count(),
            prisma.productVariant.count({
                where: { ...base, stocks: { lte: lowStockAt } },
            }),
            prisma.productVariant.count({
                where: { ...base, stocks: { lte: 0 } },
            }),
            prisma.order.groupBy({
                by: ["status"],
                where: { ...recordOwnerWhere(access.admin), createdAt: { gte: since, lt: until } },
                _count: { _all: true },
                _sum: { total: true },
            }),
            // Total of returned orders in range, found through Order.returnedAt.
            prisma.order.aggregate({
                where: {
                    ...returnedOrderWhere(),
                    ...recordOwnerWhere(access.admin),
                    createdAt: { gte: since, lt: until },
                },
                _sum: { total: true },
            }),
            // The review queue is not limited to the selected period.
            prisma.order.count({ where: { status: "PENDING", ...recordOwnerWhere(access.admin) } }),
        ]);

        const orders = orderGroups.reduce((n, g) => n + g._count._all, 0);
        // Net revenue: returned orders are subtracted.
        const revenue =
            orderGroups
                .filter(
                    (g) => g.status === "APPROVED" || g.status === "COMPLETED",
                )
                .reduce((sum, g) => sum + Number(g._sum.total ?? 0), 0) -
            Number(returned._sum.total ?? 0);

        return json({
            products,
            activeProducts: active,
            categories,
            orders,
            pendingOrders,
            revenue,
            attention,
            out,
        });
    } catch (e) {
        log.error("Failed to load dashboard metrics", { error: e, days });
        return json({ message: "Something went wrong" }, 500);
    }
}
