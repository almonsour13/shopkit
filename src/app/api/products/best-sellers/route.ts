import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

const DAYS = 90;
const MAX = 12;

export async function GET(req: Request) {
    const raw = Number(new URL(req.url).searchParams.get("limit"));
    const limit = Number.isInteger(raw) && raw > 0 ? Math.min(raw, MAX) : 5;
    const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

    try {
        const groups = await prisma.orderItem.groupBy({
            by: ["productId"],
            where: {
                productId: { not: null },
                order: {
                    status: { in: ["APPROVED", "COMPLETED"] },
                    createdAt: { gte: since },
                },
                // only products the storefront can actually show
                product: { status: "ACTIVE", deletedAt: null },
            },
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: "desc" } },
            take: limit,
        });

        if (groups.length === 0) {
            return NextResponse.json({ items: [] });
        }

        const products = await prisma.product.findMany({
            where: { id: { in: groups.map((g) => g.productId!) } },
            select: {
                id: true,
                slug: true,
                name: true,
                price: true,
                stocks: true,
                lowStockAt: true,
                images: { orderBy: { position: "asc" }, take: 1 },
                category: { select: { id: true, name: true, slug: true } },
            },
        });
        const byId = new Map(products.map((p) => [p.id, p]));

        // keep the ranking order from the groupBy
        const items = groups.flatMap((g) => {
            const p = byId.get(g.productId!);
            return p ? [{ ...p, unitsSold: g._sum.quantity ?? 0 }] : [];
        });

        return NextResponse.json(
            { items },
            {
                headers: {
                    "Cache-Control":
                        "public, s-maxage=300, stale-while-revalidate=600",
                },
            },
        );
    } catch (error) {
        console.error("GET /api/products/best-sellers:", error);
        return NextResponse.json(
            { message: "Failed to load best sellers" },
            { status: 500 },
        );
    }
}
