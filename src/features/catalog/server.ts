import type { ProductSort } from "@/features/catalog/constants";
import { cacheLife } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import {
    categorySummarySelect,
    firstProductImage,
    firstProductImageUrl,
} from "@/server/infrastructure/prisma/selects";
import {
    activeVariantWhere,
    publicVariantWithImageSelect,
    serializePublicVariant,
    summarizeVariants,
} from "@/server/infrastructure/prisma/variants";
import { countedOrderWhere } from "@/server/order-filters"; // shared revenue filter
import "server-only";

const variantAggregateSelect = {
    where: activeVariantWhere,
    select: {
        id: true,
        label: true,
        options: true,
        price: true,
        stocks: true,
        lowStockAt: true,
        isActive: true,
        deletedAt: true,
        sku: true,
        position: true,
    },
} satisfies Prisma.Product$variantsArgs;

const publicListSelect = {
    id: true,
    slug: true,
    name: true,
    images: firstProductImageUrl,
    category: { select: categorySummarySelect },
    variants: variantAggregateSelect,
} satisfies Prisma.ProductSelect;

// Only storefront-safe fields leave this query; keep cost, SKU, status,
// deletion metadata, and creator identifiers out of the public projection.
const publicDetailSelect = {
    id: true,
    slug: true,
    name: true,
    description: true,
    featured: true,
    images: { select: { url: true }, orderBy: { position: "asc" } },
    category: { select: categorySummarySelect },
    variants: {
        where: activeVariantWhere,
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: publicVariantWithImageSelect,
    },
} satisfies Prisma.ProductSelect;

export type StoreProductSummaryRecord = Prisma.ProductGetPayload<{
    select: typeof publicListSelect;
}>;

export type StoreProductDetailRecord = Prisma.ProductGetPayload<{
    select: typeof publicDetailSelect;
}>;

const PRODUCT_ORDER: Record<
    ProductSort,
    Prisma.ProductOrderByWithRelationInput[]
> = {
    newest: [{ createdAt: "desc" }, { id: "desc" }],
    "price-asc": [{ minPrice: "asc" }, { id: "asc" }],
    "price-desc": [{ minPrice: "desc" }, { id: "desc" }],
    name: [{ name: "asc" }, { id: "asc" }],
};

/** Product-level price/stock read from the variants that can be bought. */
export function summarizeStoreProduct<
    T extends { variants: StoreProductSummaryRecord["variants"] },
>(product: T) {
    const { variants, ...rest } = product;
    // Cost is admin-only; only the customer-facing numbers leave the server.
    const { price, stocks, lowStockAt, variantCount } =
        summarizeVariants(variants);
    return { ...rest, price, stocks, lowStockAt, variantCount };
}

export function serializeStoreProductDetail(product: StoreProductDetailRecord) {
    const { price, stocks, lowStockAt, variantCount } = summarizeVariants(
        product.variants,
    );
    return {
        id: product.id,
        slug: product.slug,
        name: product.name,
        description: product.description,
        featured: product.featured,
        price,
        stocks,
        lowStockAt,
        variantCount,
        images: product.images.map((image) => image.url),
        category: product.category,
        variants: product.variants.map(serializePublicVariant),
    };
}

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
            images: firstProductImage,
            category: {
                select: { id: true, name: true, slug: true },
            },
            variants: variantAggregateSelect,
        },
    });
    const productsById = new Map(
        products.map((product) => [product.id, summarizeStoreProduct(product)]),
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

    const summary = summarizeVariants(product.variants);
    return {
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: summary.price,
        inStock: summary.stocks > 0,
        image: product.images[0]?.url ?? null,
        category: product.category?.name ?? null,
    };
}
