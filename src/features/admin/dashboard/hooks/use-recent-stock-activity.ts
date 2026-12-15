import type { StockMovementType } from "@/shared/types/stock-movement";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";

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
        queryKey: dashboardKeys.movements(),
        queryFn: async ({ signal }) =>
            (
                await api.get<RecentMovement[]>(
                    "/api/admin/dashboard/recent-stock-activity",
                    { signal },
                )
            ).data,
        staleTime: 30_000,
    });
