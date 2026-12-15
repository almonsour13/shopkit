import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { firstProductImage } from "@/server/infrastructure/prisma/selects";

const DAYS = 30;

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const until = new Date();
    until.setUTCHours(0, 0, 0, 0);
    until.setUTCDate(until.getUTCDate() + 1);
    const since = new Date(until);
    since.setUTCDate(since.getUTCDate() - DAYS);

    try {
        const groups = await prisma.orderItem.groupBy({
            by: ["productId"],
            where: {
                productId: { not: null }, // removed products can't be linked
                order: {
                    status: { in: ["APPROVED", "COMPLETED"] },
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

        return json({ days: DAYS, items });
    } catch (e) {
        console.error("[GET /admin/dashboard/top-products]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
