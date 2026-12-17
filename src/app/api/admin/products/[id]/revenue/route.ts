import { requireAdmin } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client"; // adjust to your generator output
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

const DAYS = 30;

type Row = {
    revenue: number;
    cost: number;
    units: number;
    orders: number;
    revenue_recent: number;
    cost_recent: number;
    units_recent: number;
};

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const { id: key } = await params;
    const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

    try {
        const product = await prisma.product.findFirst({
            where: { OR: [{ slug: key }, { id: key }], deletedAt: null },
            select: { id: true },
        });
        if (!product) return json({ message: "Product not found" }, 404);

        // casts make Postgres return plain numbers instead of Decimal/BigInt
        const [r] = await prisma.$queryRaw<Row[]>(Prisma.sql`
            SELECT
                COALESCE(SUM(oi."lineTotal"), 0)::float8 AS revenue,
                COALESCE(SUM(oi."unitCost" * oi.quantity), 0)::float8 AS cost,
                COALESCE(SUM(oi.quantity), 0)::int AS units,
                COUNT(DISTINCT oi."orderId")::int AS orders,
                COALESCE(SUM(oi."lineTotal") FILTER (WHERE o."createdAt" >= ${since}), 0)::float8 AS revenue_recent,
                COALESCE(SUM(oi."unitCost" * oi.quantity) FILTER (WHERE o."createdAt" >= ${since}), 0)::float8 AS cost_recent,
                COALESCE(SUM(oi.quantity) FILTER (WHERE o."createdAt" >= ${since}), 0)::int AS units_recent
            FROM "OrderItem" oi
            JOIN "Order" o ON o.id = oi."orderId"
            WHERE oi."productId" = ${product.id}
              AND o.status IN ('APPROVED', 'COMPLETED')
              -- CHANGED: exclude orders that have a RETURN stock movement
              AND NOT EXISTS (
                  SELECT 1 FROM "StockMovement" sm
                  WHERE sm."orderId" = o.id AND sm.type = 'RETURN'
              )
        `);

        return json({
            days: DAYS,
            allTime: {
                revenue: r.revenue,
                profit: r.revenue - r.cost,
                units: r.units,
                orders: r.orders,
            },
            recent: {
                revenue: r.revenue_recent,
                profit: r.revenue_recent - r.cost_recent,
                units: r.units_recent,
            },
        });
    } catch (e) {
        console.error("[GET /admin/products/:id/revenue]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
