import { orderKeys } from "@/features/admin/orders";
import type { OrderStatus } from "@/features/admin/orders";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

type OrderActivityItem = {
    id: string;
    number: number;
    total: number;
    createdAt: string;
};

export type RecentOrder = OrderActivityItem & {
    status: OrderStatus;
};

export type RecentOrdersResponse = {
    recentOrders: RecentOrder[];
    pendingOrders: OrderActivityItem[];
};

export const useRecentOrders = () =>
    useQuery({
        queryKey: orderKeys.dashboard.recent(),
        queryFn: async ({ signal }) =>
            (
                await api.get<RecentOrdersResponse>(
                    "/api/admin/dashboard/recent-orders",
                    { signal },
                )
            ).data,
        staleTime: 30_000,
        refetchInterval: 60_000,
    });
