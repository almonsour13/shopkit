import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";

export type SalesRange = 7 | 30 | 90;

export type SalesTrend = {
    days: number;
    revenue: number;
    orders: number;
    points: { date: string; revenue: number; orders: number }[];
};

export const useSalesTrend = (days: SalesRange) =>
    useQuery({
        queryKey: dashboardKeys.salesTrend(days),
        queryFn: async ({ signal }) =>
            (
                await api.get<SalesTrend>("/api/admin/dashboard/sales-trend", {
                    params: { days },
                    signal,
                })
            ).data,
        // switching the range keeps the old chart instead of a skeleton
        placeholderData: keepPreviousData,
        staleTime: 30_000,
    });
