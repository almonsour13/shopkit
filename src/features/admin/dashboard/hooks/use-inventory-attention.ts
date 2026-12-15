import { api } from "@/shared/lib/api";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";
import { useQuery } from "@tanstack/react-query";

export type AttentionItem = {
    id: string;
    slug: string;
    name: string;
    stocks: number;
    lowStockAt: number;
};

export const useInventoryAttention = () =>
    useQuery({
        queryKey: dashboardKeys.attention(),
        queryFn: async ({ signal }) =>
            (
                await api.get<AttentionItem[]>(
                    "/api/admin/dashboard/inventory-attention",
                    { signal },
                )
            ).data,
        staleTime: 30_000,
    });
