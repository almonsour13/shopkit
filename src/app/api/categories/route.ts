import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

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
    const log = logger.child({ route: "GET /api/categories" });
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

        return json(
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
        log.error("Failed to load categories", { error });

        return json({ message: "Failed to load categories" }, 500);
    }
}
