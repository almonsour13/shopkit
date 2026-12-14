import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/shared/lib/http";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest } from "next/server";

interface RouteContext {
    params: Promise<{
        id: string; // product id or slug
    }>;
}

// Only these fields ever leave the server on the public storefront. Never add
// costPrice, sku, status, deletedAt or createdById here.
const publicSelect = {
    id: true,
    slug: true,
    name: true,
    description: true,
    price: true,
    stocks: true,
    lowStockAt: true,
    featured: true,
    images: { select: { url: true }, orderBy: { position: "asc" } },
    category: { select: { id: true, name: true, slug: true, imageUrl: true } },
} satisfies Prisma.ProductSelect;

// public product details
export async function GET(_request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;

        const product = await prisma.product.findFirst({
            where: {
                status: "ACTIVE",
                deletedAt: null,
                OR: [{ id }, { slug: id }],
            },
            select: publicSelect,
        });

        if (!product) {
            return json({ message: "Product not found" }, 404);
        }

        const { price, images, ...rest } = product;

        return json({
            ...rest,
            price: price.toNumber(),
            images: images.map((image) => image.url), // string[], as the UI expects
        });
    } catch (error) {
        console.error("GET /api/products/[id]:", error);

        return json({ message: "Failed to load product" }, 500);
    }
}
