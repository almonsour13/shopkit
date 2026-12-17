import type { Category } from "@/shared/types/category";

export const PRODUCT_STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface Product {
    id: string;
    slug: string;
    sku: string;
    name: string;
    description: string | null;
    price: number;
    stocks: number;
    lowStockAt: number;
    featured: boolean;
    images: string[];
    category: Category | null;
}

export type PublicProduct = Product;

export interface ProductImage {
    id: string;
    productId: string;
    url: string;
    storageKey: string | null;
    alt: string | null;
    width: number | null;
    height: number | null;
    position: number;
    createdAt: string;
}

export interface AdminProduct extends Omit<Product, "images"> {
    status: ProductStatus;
    costPrice: number;
    categoryId: string | null;
    createdById: string | null;
    images: ProductImage[];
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
