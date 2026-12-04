import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

// Public list of categories, used for the storefront filter.
export async function GET() {
    try {
        const items = await prisma.category.findMany({
            // Optional: only show categories that have visible products.
            // Adjust "products" to your relation name.
            // where: {
            //     products: { some: { status: "ACTIVE", deletedAt: null } },
            // },
            // select: categorySelect, // { id, name, slug }
            orderBy: [{ name: "asc" }, { id: "asc" }],
        });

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
            { error: "Failed to load categories" },
            { status: 500 },
        );
    }
}
