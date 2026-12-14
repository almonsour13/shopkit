import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

// Only these fields ever leave the server on the public categories list.
const publicSelect = {
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
    // visible products only, so the count matches what the storefront shows
    _count: {
        select: { products: { where: { status: "ACTIVE", deletedAt: null } } },
    },
} satisfies Prisma.CategorySelect;

// Public list of categories, used for the storefront filter and the home page.
export async function GET() {
    try {
        const rows = await prisma.category.findMany({
            // hide categories with nothing to show customers
            where: {
                products: { some: { status: "ACTIVE", deletedAt: null } },
            },
            select: publicSelect,
            orderBy: [{ name: "asc" }, { id: "asc" }],
        });

        const items = rows.map(({ _count, ...category }) => ({
            ...category,
            productCount: _count.products,
        }));

        return NextResponse.json(
            { items },
            {
                headers: {
                    // Categories rarely change; let the CDN cache briefly.
                    "Cache-Control":
                        "public, s-maxage=300, stale-while-revalidate=600",
                },
            },
        );
    } catch (error) {
        console.error("GET /api/categories:", error);

        return NextResponse.json(
            { message: "Failed to load categories" },
            { status: 500 },
        );
    }
}
