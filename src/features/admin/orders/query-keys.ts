import type { OrderStatus } from "@/features/admin/orders/constants";

export type AdminOrderFilters = {
    search: string;
    status: OrderStatus | "ALL";
    date?: string;
    page: number;
    limit: number;
};

export const orderKeys = {
    all: ["orders"] as const,
    lists: () => [...orderKeys.all, "list"] as const,
    list: (filters: AdminOrderFilters) =>
        [...orderKeys.lists(), filters] as const,
    summary: () => [...orderKeys.all, "summary"] as const,
    detail: (number: string | number) =>
        [...orderKeys.all, "detail", number] as const,
    productOptions: (filters: {
        search: string;
        category: string;
        page: number;
        limit: number;
    }) => [...orderKeys.all, "product-options", filters] as const,
    productRevenue: (id: string) =>
        [...orderKeys.all, "product-revenue", id] as const,
    dashboard: {
        recent: () => [...orderKeys.all, "dashboard", "recent"] as const,
        salesTrend: (days: number) =>
            [...orderKeys.all, "dashboard", "sales-trend", days] as const,
    },
};
