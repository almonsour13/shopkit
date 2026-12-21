import type { Category } from "@/shared/types/category";

export const PRODUCT_STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductVariantOption {
    name: string;
    value: string;
}

/** A buyable option of a product, as shown to customers. */
export interface PublicProductVariant {
    id: string;
    label: string;
    options: Record<string, string> | null;
    price: number;
    stocks: number;
    lowStockAt: number;
    isActive: boolean;
    imageUrl: string | null;
}

export interface Product {
    id: string;
    slug: string;
    /** Present on admin and POS records; not exposed on the public storefront. */
    sku?: string;
    name: string;
    description: string | null;
    /** Lowest active variant price. */
    price: number;
    /** Total stock across active variants. */
    stocks: number;
    lowStockAt: number;
    featured: boolean;
    images: string[];
    category: Category | null;
    /** Number of active variants; 1 for plain products. */
    variantCount: number;
    /** Included on the product detail response only. */
    variants?: PublicProductVariant[];
    /** Set on flattened order/POS option rows: one row per variant. */
    variantId?: string;
    variantLabel?: string;
    /** Raw product name (without the variant) on flattened option rows. */
    productName?: string;
}

export type PublicProduct = Product;

export interface ProductImage {
    id: string;
    productId: string;
    variantId: string | null;
    url: string;
    storageKey: string | null;
    alt: string | null;
    width: number | null;
    height: number | null;
    position: number;
    createdAt: string;
}

export interface AdminProductVariant {
    id: string;
    productId: string;
    sku: string;
    label: string;
    options: Record<string, string> | null;
    isActive: boolean;
    price: number;
    costPrice: number;
    stocks: number;
    lowStockAt: number;
    position: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

export interface AdminProduct extends Omit<Product, "images" | "variants"> {
    /** SKU of the default variant (kept for simple products). */
    sku: string;
    status: ProductStatus;
    /** Cost of the default variant; per-variant cost lives on `variants`. */
    costPrice: number;
    categoryId: string | null;
    createdById: string | null;
    images: ProductImage[];
    variants: AdminProductVariant[];
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    createdBy: {
        id: string;
        name: string;
    } | null;
}

export interface AdminProductListItem extends AdminProduct {
    /** Revenue from approved and completed orders, excluding returned orders. */
    revenue: number;
    /** Units sold in approved and completed orders, excluding returned orders. */
    sold: number;
    /** Realized profit using saved unit-cost snapshots, excluding returned orders. */
    profit: number;
}
