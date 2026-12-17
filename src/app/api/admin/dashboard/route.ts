import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    // Field reference compares two columns of the same row
    const lowStockAt = prisma.product.fields.lowStockAt;
    const base = { deletedAt: null };
    const attentionWhere = { ...base, stocks: { lte: lowStockAt } };

    try {
        const [
            productCount,
            activeCount,
            categoryCount,
            attentionCount,
            outCount,
            orderGroups,
            returned, // CHANGED: total of returned orders
            attentionItems,
            recentOrders,
            recentMovements,
        ] = await Promise.all([
            prisma.product.count({ where: base }),
            prisma.product.count({ where: { ...base, status: "ACTIVE" } }),
            prisma.category.count(),
            prisma.product.count({ where: attentionWhere }),
            prisma.product.count({ where: { ...base, stocks: { lte: 0 } } }),
            prisma.order.groupBy({
                by: ["status"],
                _count: { _all: true },
                _sum: { total: true },
            }),
            // CHANGED: sum of approved/completed orders that have a RETURN stock movement
            prisma.order.aggregate({
                where: {
                    status: { in: ["APPROVED", "COMPLETED"] },
                    stockMovements: { some: { type: "RETURN" } },
                },
                _sum: { total: true },
            }),
            prisma.product.findMany({
                where: attentionWhere,
                orderBy: [{ stocks: "asc" }, { name: "asc" }],
                take: 5,
                select: {
                    id: true,
                    slug: true,
                    name: true,
                    stocks: true,
                    lowStockAt: true,
                },
            }),
            prisma.order.findMany({
                orderBy: { createdAt: "desc" },
                take: 5,
                select: {
                    id: true,
                    number: true,
                    status: true,
                    total: true,
                    createdAt: true,
                },
            }),
            prisma.stockMovement.findMany({
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                take: 5,
                select: {
                    id: true,
                    type: true,
                    delta: true,
                    stockAfter: true,
                    createdAt: true,
                    product: { select: { name: true, slug: true } },
                    createdBy: { select: { name: true } },
                },
            }),
        ]);

        const ordersByStatus = Object.fromEntries(
            orderGroups.map((g) => [g.status, g._count._all]),
        ) as Record<string, number>;

        const orderCount = orderGroups.reduce((n, g) => n + g._count._all, 0);
        // CHANGED: revenue now subtracts returned orders
        const revenue =
            orderGroups
                .filter(
                    (g) => g.status === "APPROVED" || g.status === "COMPLETED",
                )
                .reduce((sum, g) => sum + Number(g._sum.total ?? 0), 0) -
            Number(returned._sum.total ?? 0);

        return json({
            metrics: {
                products: productCount,
                activeProducts: activeCount,
                categories: categoryCount,
                orders: orderCount,
                pendingOrders: ordersByStatus.PENDING ?? 0,
                revenue,
                attention: attentionCount,
                out: outCount,
            },
            ordersByStatus,
            attentionItems,
            recentOrders: recentOrders.map((o) => ({
                ...o,
                total: Number(o.total), // Decimal -> number
            })),
            recentMovements,
        });
    } catch (e) {
        console.error("[GET /dashboard]", e);
        return json({ message: "Something went wrong" }, { status: 500 });
    }
}
