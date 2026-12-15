import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    // Field reference compares two columns of the same row
    const lowStockAt = prisma.product.fields.lowStockAt;
    const base = { deletedAt: null };

    try {
        const [products, active, categories, attention, out, orderGroups] =
            await Promise.all([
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
                    _count: { _all: true },
                    _sum: { total: true },
                }),
            ]);

        const orders = orderGroups.reduce((n, g) => n + g._count._all, 0);
        const pendingOrders =
            orderGroups.find((g) => g.status === "PENDING")?._count._all ?? 0;
        const revenue = orderGroups
            .filter((g) => g.status === "APPROVED" || g.status === "COMPLETED")
            .reduce((sum, g) => sum + Number(g._sum.total ?? 0), 0);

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
