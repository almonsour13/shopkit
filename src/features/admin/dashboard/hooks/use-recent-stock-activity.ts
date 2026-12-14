import type { StockMovementType } from "@/features/admin/inventory/constants";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export type RecentMovement = {
    id: string;
    type: StockMovementType;
    delta: number;
    stockAfter: number;
    createdAt: string;
    product: { name: string; slug: string };
    createdBy: { name: string } | null;
};

export const useRecentStockActivity = () =>
    useQuery({
        queryKey: ["products", "dashboard", "movements"],
        queryFn: async ({ signal }) =>
            (
                await api.get<RecentMovement[]>(
                    "/api/admin/dashboard/recent-stock-activity",
                    { signal },
                )
            ).data,
        staleTime: 30_000,
    });
