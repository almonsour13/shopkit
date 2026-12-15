import { prisma } from "@/server/infrastructure/prisma";
import { SITE_URL } from "@/config/site-url";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const products = await prisma.product.findMany({
        where: { status: "ACTIVE", deletedAt: null },
        select: { slug: true, updatedAt: true },
    });

    return [
        {
            url: `${SITE_URL}/`,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${SITE_URL}/products`,
            changeFrequency: "daily",
            priority: 0.8,
        },
        ...products.map((product) => ({
            url: `${SITE_URL}/products/${encodeURIComponent(product.slug)}`,
            lastModified: product.updatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.7,
        })),
    ];
}
