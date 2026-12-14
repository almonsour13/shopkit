/**
 * Query keys.
 *
 * Hierarchy (broad -> narrow) lets you invalidate at any level:
 *   productKeys.all            -> every product query (storefront + admin)
 *   productKeys.lists()        -> every storefront list
 *   productKeys.list(f)        -> one storefront list
 *   productKeys.admin()        -> everything the admin fetched
 *   productKeys.adminList(f)   -> one admin table page
 */

export type ProductListFilters = {
    q: string;
    /** Category slug. "" means all categories. */
    category: string;
    page: number;
    limit: number;
};

export type AdminProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type AdminProductFilters = {
    q: string;
    status?: AdminProductStatus;
    category: string;
    page: number;
    limit: number;
};

export const productKeys = {
    all: ["products"] as const,
    lists: () => [...productKeys.all, "list"] as const,
    list: (filters: ProductListFilters) =>
        [...productKeys.lists(), filters] as const,
    detail: (id: string) => [...productKeys.all, "detail", id] as const,
    featured: (limit: number) =>
        [...productKeys.all, "featured", limit] as const,
    stockMovements: (id: string) =>
        [...productKeys.all, id, "stock-movements"] as const,

    admin: () => [...productKeys.all, "admin"] as const,
    adminLists: () => [...productKeys.admin(), "list"] as const,
    adminList: (filters: AdminProductFilters) =>
        [...productKeys.adminLists(), filters] as const,
};

export const categoryKeys = {
    all: ["categories"] as const,
    list: () => [...categoryKeys.all, "list"] as const,
};
