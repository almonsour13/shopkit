import { orderKeys } from "@/features/admin/orders";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export type ProductRevenue = {
    days: number;
    allTime: { revenue: number; profit: number; units: number; orders: number };
    recent: { revenue: number; profit: number; units: number };
};

export function useProductRevenue() {
    const { id } = useParams<{ id: string }>();

    return useQuery({
        queryKey: orderKeys.productRevenue(id),
        queryFn: async ({ signal }) =>
            (
                await api.get<ProductRevenue>(
                    `/api/admin/products/${id}/revenue`,
                    { signal },
                )
            ).data,
        enabled: Boolean(id),
        staleTime: 30_000,
    });
}
