import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";

const RANGES = [7, 30, 90];

export async function GET(request?: NextRequest) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const rawDays = Number(request?.nextUrl.searchParams.get("days"));
    const days = RANGES.includes(rawDays) ? rawDays : 30;
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));
    const until = new Date(since);
    until.setUTCDate(until.getUTCDate() + days);

    // Field reference compares two columns of the same row
    const lowStockAt = prisma.product.fields.lowStockAt;
    const base = { deletedAt: null };

    try {
        // CHANGED: added `returned` to the destructured results
        const [
            products,
            active,
            categories,
            attention,
            out,
            orderGroups,
            returned,
        ] = await Promise.all([
            prisma.product.count({ where: base }),
            prisma.product.count({ where: { ...base, status: "ACTIVE" } }),
            prisma.category.count(),
            prisma.product.count({
                where: { ...base, stocks: { lte: lowStockAt } },
            }),
            prisma.product.count({
                where: { ...base, stocks: { lte: 0 } },
            }),
            prisma.order.groupBy({
                by: ["status"],
                where: { createdAt: { gte: since, lt: until } },
                _count: { _all: true },
                _sum: { total: true },
            }),
            // CHANGED: total of approved/completed orders in range that have a RETURN stock movement
            prisma.order.aggregate({
                where: {
                    createdAt: { gte: since, lt: until },
                    status: { in: ["APPROVED", "COMPLETED"] },
                    stockMovements: { some: { type: "RETURN" } },
                },
                _sum: { total: true },
            }),
        ]);

        const orders = orderGroups.reduce((n, g) => n + g._count._all, 0);
        const pendingOrders =
            orderGroups.find((g) => g.status === "PENDING")?._count._all ?? 0;
        // CHANGED: revenue now subtracts returned orders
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
        console.error("[GET /admin/dashboard/metrics]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
