import type { Prisma } from "@/generated/prisma/client";
import { parseVariantOptions } from "@/shared/lib/variants";
import "server-only";

/** Active, non-deleted variants included with every orderable product. */
export const orderProductSelect = {
    id: true,
    name: true,
    status: true,
    deletedAt: true,
    variants: {
        where: { deletedAt: null },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: {
            id: true,
            sku: true,
            label: true,
            options: true,
            price: true,
            costPrice: true,
            stocks: true,
            lowStockAt: true,
            isActive: true,
        },
    },
} satisfies Prisma.ProductSelect;

export type OrderableProductRecord = Prisma.ProductGetPayload<{
    select: typeof orderProductSelect;
}>;

export type OrderableVariantRecord =
    OrderableProductRecord["variants"][number];

export type VariantChoice =
    | { ok: true; product: OrderableProductRecord; variant: OrderableVariantRecord }
    | {
          ok: false;
          reason: "product-unavailable" | "variant-required" | "variant-unavailable";
      };

/**
 * Picks the variant a customer or cashier meant. Plain products (one default
 * variant) keep working without a variantId; products with options must send
 * one, and it has to be active.
 */
export function pickOrderVariant(
    product: OrderableProductRecord | null | undefined,
    variantId?: string | null,
): VariantChoice {
    if (!product || product.status !== "ACTIVE" || product.deletedAt) {
        return { ok: false, reason: "product-unavailable" };
    }

    const active = product.variants.filter((variant) => variant.isActive);

    if (variantId) {
        const variant = active.find((item) => item.id === variantId);
        return variant
            ? { ok: true, product, variant }
            : { ok: false, reason: "variant-unavailable" };
    }

    const defaultVariant =
        active.find(
            (variant) =>
                variant.label === "Default" &&
                parseVariantOptions(variant.options) === null,
        ) ?? (active.length === 1 ? active[0] : undefined);

    return defaultVariant
        ? { ok: true, product, variant: defaultVariant }
        : { ok: false, reason: "variant-required" };
}

/** "Product (Variant)" unless it is the plain default variant. */
export function orderLineName(
    productName: string,
    variantLabel?: string | null,
) {
    return variantLabel && variantLabel !== "Default"
        ? `${productName} (${variantLabel})`
        : productName;
}
