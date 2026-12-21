import type { Prisma } from "@/generated/prisma/client";
import {
    lowestVariantPrice,
    parseVariantOptions,
    totalVariantStock,
} from "@/shared/lib/variants";
import type {
    AdminProductVariant,
    PublicProductVariant,
} from "@/shared/types";
import "server-only";

/** Variants a customer can see and buy. */
export const activeVariantWhere = {
    deletedAt: null,
    isActive: true,
} satisfies Prisma.ProductVariantWhereInput;

export const publicVariantSelect = {
    id: true,
    label: true,
    options: true,
    price: true,
    stocks: true,
    lowStockAt: true,
    isActive: true,
    position: true,
    deletedAt: true,
} satisfies Prisma.ProductVariantSelect;

export const publicVariantWithImageSelect = {
    ...publicVariantSelect,
    images: {
        select: { url: true },
        orderBy: { position: "asc" },
        take: 1,
    },
} satisfies Prisma.ProductVariantSelect;

export const adminVariantSelect = {
    id: true,
    productId: true,
    sku: true,
    label: true,
    options: true,
    isActive: true,
    price: true,
    costPrice: true,
    stocks: true,
    lowStockAt: true,
    position: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
} satisfies Prisma.ProductVariantSelect;

type PublicVariantRecord = Prisma.ProductVariantGetPayload<{
    select: typeof publicVariantSelect;
}>;

type PublicVariantWithImageRecord = Prisma.ProductVariantGetPayload<{
    select: typeof publicVariantWithImageSelect;
}>;

type AdminVariantRecord = Prisma.ProductVariantGetPayload<{
    select: typeof adminVariantSelect;
}>;

export function serializePublicVariant(
    variant: PublicVariantRecord | PublicVariantWithImageRecord,
): PublicProductVariant {
    return {
        id: variant.id,
        label: variant.label,
        options: parseVariantOptions(variant.options),
        price: variant.price.toNumber(),
        stocks: variant.stocks,
        lowStockAt: variant.lowStockAt,
        isActive: variant.deletedAt === null && variant.isActive,
        imageUrl:
            "images" in variant ? (variant.images[0]?.url ?? null) : null,
    };
}

export function serializeAdminVariant(
    variant: AdminVariantRecord,
): AdminProductVariant {
    return {
        id: variant.id,
        productId: variant.productId,
        sku: variant.sku,
        label: variant.label,
        options: parseVariantOptions(variant.options),
        isActive: variant.isActive,
        price: variant.price.toNumber(),
        costPrice: variant.costPrice.toNumber(),
        stocks: variant.stocks,
        lowStockAt: variant.lowStockAt,
        position: variant.position,
        createdAt: variant.createdAt.toISOString(),
        updatedAt: variant.updatedAt.toISOString(),
        deletedAt: variant.deletedAt?.toISOString() ?? null,
    };
}

export type VariantSummaryInput = {
    label?: string;
    options?: unknown;
    price: { toNumber(): number } | number;
    costPrice?: { toNumber(): number } | number;
    stocks: number;
    lowStockAt: number;
    isActive?: boolean;
    deletedAt?: Date | string | null;
};

const toNumber = (value: { toNumber(): number } | number) =>
    typeof value === "number" ? value : value.toNumber();

/**
 * Product-level numbers the to storefront and admin lists read from. Variants
 * stay the source of truth; these values are derived, never stored twice.
 */
export function summarizeVariants<T extends VariantSummaryInput>(
    variants: T[],
) {
    const normalized = variants.map((variant) => ({
        label: variant.label ?? "Default",
        options: parseVariantOptions(variant.options),
        price: toNumber(variant.price),
        costPrice:
            variant.costPrice === undefined ? 0 : toNumber(variant.costPrice),
        stocks: variant.stocks,
        lowStockAt: variant.lowStockAt,
        isActive: variant.isActive !== false,
        deletedAt: variant.deletedAt ?? null,
    }));
    const defaultVariant =
        normalized.find(
            (variant) => variant.label === "Default" && !variant.options,
        ) ?? normalized[0];

    return {
        price: lowestVariantPrice(normalized) ?? 0,
        costPrice: defaultVariant?.costPrice ?? 0,
        stocks: totalVariantStock(normalized),
        lowStockAt: defaultVariant?.lowStockAt ?? 5,
        variantCount: normalized.filter(
            (variant) => variant.isActive && !variant.deletedAt,
        ).length,
    };
}
