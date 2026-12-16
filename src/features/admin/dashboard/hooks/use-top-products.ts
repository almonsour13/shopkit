import { api } from "@/shared/lib/api";
import { ProductImage } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";

export type TopProducts = {
    days: number;
    items: {
        id: string;
        slug: string;
        name: string;
        stocks: number;
        lowStockAt: number;
        unitsSold: number;
        revenue: number;
        images: ProductImage[];
    }[];
};

export const useTopProducts = (days: 7 | 30 | 90 = 30) =>
    useQuery({
        queryKey: dashboardKeys.topProducts(days),
        queryFn: async ({ signal }) =>
            (
                await api.get<TopProducts>(
                    "/api/admin/dashboard/top-products",
                    { params: { days }, signal },
                )
            ).data,
        staleTime: 60_000,
    });
