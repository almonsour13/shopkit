import { api } from "@/shared/lib/api";
import { ProductImage } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";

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

export const useTopProducts = () =>
    useQuery({
        queryKey: ["orders", "dashboard", "top-products"],
        queryFn: async ({ signal }) =>
            (
                await api.get<TopProducts>(
                    "/api/admin/dashboard/top-products",
                    { signal },
                )
            ).data,
        staleTime: 60_000,
    });
