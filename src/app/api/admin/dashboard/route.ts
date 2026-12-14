import { requireAdmin } from "@/features/auth/session";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";
const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json(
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
        const revenue = orderGroups
            .filter((g) => g.status === "APPROVED" || g.status === "COMPLETED")
            .reduce((sum, g) => sum + Number(g._sum.total ?? 0), 0);

        return NextResponse.json({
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
        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500 },
        );
    }
}
