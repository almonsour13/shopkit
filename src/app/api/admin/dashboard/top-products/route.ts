import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { firstProductImage } from "@/server/infrastructure/prisma/selects";
import { countedOrderWhere } from "@/server/order-filters"; // CHANGED: shared revenue filter

const RANGES = [7, 30, 90];

export async function GET(request?: Request) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const rawDays = Number(
        request ? new URL(request.url).searchParams.get("days") : 30,
    );
    const days = RANGES.includes(rawDays) ? rawDays : 30;
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));
    const until = new Date(since);
    until.setUTCDate(until.getUTCDate() + days);

    try {
        const groups = await prisma.orderItem.groupBy({
            by: ["productId"],
            where: {
                productId: { not: null }, // removed products can't be linked
                order: {
                    ...countedOrderWhere(), // CHANGED: approved/completed and not returned
                    createdAt: { gte: since, lt: until },
                },
            },
            _sum: { quantity: true, lineTotal: true },
            orderBy: { _sum: { quantity: "desc" } },
            take: 5,
        });

        const products = await prisma.product.findMany({
            where: { id: { in: groups.map((g) => g.productId!) } },
            select: {
                id: true,
                slug: true,
                name: true,
                stocks: true,
                lowStockAt: true,
                images: firstProductImage,
            },
        });
        const byId = new Map(products.map((p) => [p.id, p]));

        const items = groups.flatMap((g) => {
            const p = byId.get(g.productId!);
            return p
                ? [
                      {
                          ...p,
                          unitsSold: g._sum.quantity ?? 0,
                          revenue: Number(g._sum.lineTotal ?? 0),
                      },
                  ]
                : [];
        });

        return json({ days, items });
    } catch (e) {
        console.error("[GET /admin/dashboard/top-products]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
