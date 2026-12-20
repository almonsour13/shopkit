import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { countedOrderWhere } from "@/server/order-filters";

const NO_STORE = { "Cache-Control": "private, no-store" };
const LOOKBACK_DAYS = 30;
const TARGET_COVERAGE_DAYS = 30;

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/inventory/intelligence" });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    try {
        const now = new Date();
        const since = new Date(now);
        since.setUTCDate(since.getUTCDate() - LOOKBACK_DAYS);

        const [products, sales] = await Promise.all([
            prisma.product.findMany({
                where: { deletedAt: null, status: "ACTIVE" },
                select: { id: true, name: true, sku: true, stocks: true, lowStockAt: true },
                orderBy: { name: "asc" },
            }),
            prisma.orderItem.groupBy({
                by: ["productId"],
                where: {
                    productId: { not: null },
                    order: {
                        ...countedOrderWhere(),
                        createdAt: { gte: since, lt: now },
                    },
                },
                _sum: { quantity: true },
            }),
        ]);

        const soldByProduct = new Map(
            sales.filter((item) => item.productId).map((item) => [
                item.productId as string,
                item._sum.quantity ?? 0,
            ]),
        );

        const recommendations = products.flatMap((product) => {
            const unitsSold = soldByProduct.get(product.id) ?? 0;
            const averageDailySales = unitsSold / LOOKBACK_DAYS;
            if (averageDailySales <= 0) return [];

            const daysOfStock = product.stocks / averageDailySales;
            if (daysOfStock > TARGET_COVERAGE_DAYS) return [];

            return [{
                id: product.id,
                name: product.name,
                sku: product.sku,
                stocks: product.stocks,
                lowStockAt: product.lowStockAt,
                unitsSold,
                averageDailySales: Math.round(averageDailySales * 100) / 100,
                daysOfStock: Math.round(daysOfStock * 10) / 10,
                recommendedRestock: Math.max(
                    0,
                    Math.ceil(averageDailySales * TARGET_COVERAGE_DAYS - product.stocks),
                ),
            }];
        }).sort((a, b) => a.daysOfStock - b.daysOfStock);

        return json({
            data: recommendations,
            meta: {
                lookbackDays: LOOKBACK_DAYS,
                targetCoverageDays: TARGET_COVERAGE_DAYS,
                generatedAt: now.toISOString(),
            },
        }, { headers: NO_STORE });
    } catch (error) {
        log.error("Failed to calculate inventory recommendations", { error });
        return json({ message: "Failed to calculate inventory recommendations." }, {
            status: 500,
            headers: NO_STORE,
        });
    }
}
