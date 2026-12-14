import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type SalesRange = 7 | 30 | 90;

export type SalesTrend = {
    days: number;
    revenue: number;
    orders: number;
    points: { date: string; revenue: number; orders: number }[];
};

export const useSalesTrend = (days: SalesRange) =>
    useQuery({
        queryKey: ["orders", "dashboard", "sales-trend", days],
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
