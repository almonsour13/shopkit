/**
 * Storefront query keys.
 *
 * Hierarchy (broad -> narrow) lets you invalidate at any level:
 *   productKeys.all         -> every storefront product query
 *   productKeys.lists()     -> every product list, whatever the filters
 *   productKeys.list(f)     -> one specific list (search + category + page)
 *   productKeys.detail(id)  -> one product page
 *   productKeys.featured(n) -> the "new arrivals" list
 */

export type ProductListFilters = {
    q: string;
    /** Category slug. "" means all categories. */
    category: string;
    page: number;
    limit: number;
    inStock?: boolean;
    sort?: string;
};

export const productKeys = {
    all: ["products"] as const,
    lists: () => [...productKeys.all, "list"] as const,
    list: (filters: ProductListFilters) =>
        [...productKeys.lists(), filters] as const,
    detail: (id: string) => [...productKeys.all, "detail", id] as const,
    related: (categorySlug: string) =>
        [...productKeys.all, "related", categorySlug] as const,
    featured: (limit: number) =>
        [...productKeys.all, "featured", limit] as const,
    bestSellers: (limit: number) =>
        [...productKeys.all, "best-sellers", limit] as const,
};

export { categoryKeys } from "@/shared/lib/query-keys/category-keys";
