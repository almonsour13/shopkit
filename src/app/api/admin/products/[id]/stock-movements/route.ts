import { requireAdmin } from "@/features/auth/session";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Holds a slug, or an id for older links
    const { id: key } = await params;

    // Optional ?limit=, clamped to 1..MAX_LIMIT
    const raw = Number(new URL(req.url).searchParams.get("limit"));
    const limit =
        Number.isInteger(raw) && raw > 0
            ? Math.min(raw, MAX_LIMIT)
            : DEFAULT_LIMIT;

    try {
        // Resolve the product once, so the 404 check and the query agree
        const product = await prisma.product.findFirst({
            where: { OR: [{ slug: key }, { id: key }], deletedAt: null },
            select: { id: true },
        });
        if (!product) {
            return NextResponse.json(
                { message: "Product not found" },
                { status: 404 },
            );
        }

        const movements = await prisma.stockMovement.findMany({
            where: { productId: product.id },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }], // id breaks ties
            take: limit,
            select: {
                id: true,
                type: true,
                delta: true,
                stockAfter: true,
                note: true,
                createdAt: true,
                createdBy: { select: { name: true } },
            },
        });

        return NextResponse.json(movements);
    } catch (e) {
        console.error("[GET /products/:slug/stock-movements]", e);
        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500 },
        );
    }
}
