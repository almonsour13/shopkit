import type { ProductSort } from "@/features/catalog/constants";
import { cacheLife } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import {
    categorySummarySelect,
    firstProductImage,
    firstProductImageUrl,
} from "@/server/infrastructure/prisma/selects";
import { countedOrderWhere } from "@/server/order-filters"; // shared revenue filter
import "server-only";

const publicListSelect = {
    id: true,
    slug: true,
    name: true,
    price: true,
    stocks: true,
    images: firstProductImageUrl,
    category: { select: categorySummarySelect },
} satisfies Prisma.ProductSelect;

// Only storefront-safe fields leave this query; keep cost, SKU, status,
// deletion metadata, and creator identifiers out of the public projection.
const publicDetailSelect = {
    id: true,
    slug: true,
    name: true,
    description: true,
    price: true,
    stocks: true,
    lowStockAt: true,
    featured: true,
    images: { select: { url: true }, orderBy: { position: "asc" } },
    category: { select: categorySummarySelect },
} satisfies Prisma.ProductSelect;

const PRODUCT_ORDER: Record<ProductSort, Prisma.ProductOrderByWithRelationInput[]> = {
    newest: [{ createdAt: "desc" }, { id: "desc" }],
    "price-asc": [{ price: "asc" }, { id: "asc" }],
    "price-desc": [{ price: "desc" }, { id: "desc" }],
    name: [{ name: "asc" }, { id: "asc" }],
};

export function findStoreProducts(
    where: Prisma.ProductWhereInput,
    skip: number,
    take: number,
    sort: ProductSort = "newest",
) {
    return prisma.$transaction([
        prisma.product.findMany({
            where,
            select: publicListSelect,
            orderBy: PRODUCT_ORDER[sort],
            skip,
            take,
        }),
        prisma.product.count({ where }),
    ]);
}

export function findStoreProductByIdOrSlug(identifier: string) {
    return prisma.product.findFirst({
        where: {
            status: "ACTIVE",
            deletedAt: null,
            OR: [{ id: identifier }, { slug: identifier }],
        },
        select: publicDetailSelect,
    });
}

export async function findBestSellingProducts(since: Date, limit: number) {
    const groups = await prisma.orderItem.groupBy({
        by: ["productId"],
        where: {
            productId: { not: null },
            order: {
                ...countedOrderWhere(), // approved/completed and not returned
                createdAt: { gte: since },
            },
            // only products the storefront can actually show
            product: { status: "ACTIVE", deletedAt: null },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: limit,
    });

    if (groups.length === 0) return [];

    const products = await prisma.product.findMany({
        where: { id: { in: groups.map((group) => group.productId!) } },
        select: {
            id: true,
            slug: true,
            name: true,
            price: true,
            stocks: true,
            lowStockAt: true,
            images: firstProductImage,
            category: {
                select: { id: true, name: true, slug: true },
            },
        },
    });
    const productsById = new Map(
        products.map((product) => [product.id, product]),
    );

    // keep the ranking order from the groupBy
    return groups.flatMap((group) => {
        const product = productsById.get(group.productId!);
        return product
            ? [{ ...product, unitsSold: group._sum.quantity ?? 0 }]
            : [];
    });
}

/**
 * Public product facts for page metadata and structured data. Cached briefly,
 * so link previews and crawlers do not each query the database.
 */
export async function getProductSeo(identifier: string) {
    "use cache";
    cacheLife("minutes");

    const product = await findStoreProductByIdOrSlug(identifier);
    if (!product) return null;

    return {
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: product.price.toNumber(),
        inStock: product.stocks > 0,
        image: product.images[0]?.url ?? null,
        category: product.category?.name ?? null,
    };
}
