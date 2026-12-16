import { api } from "@/shared/lib/api";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";
import { useQuery } from "@tanstack/react-query";

export type DashboardMetrics = {
    products: number;
    activeProducts: number;
    categories: number;
    orders: number;
    pendingOrders: number;
    revenue: number;
    attention: number;
    out: number;
};

export const useDashboardMetrics = (days: 7 | 30 | 90 = 30) =>
    useQuery({
        queryKey: dashboardKeys.metrics(days),
        queryFn: async ({ signal }) =>
            (
                await api.get<DashboardMetrics>(
                    "/api/admin/dashboard/metrics",
                    { params: { days }, signal },
                )
            ).data,
        staleTime: 30_000,
    });
