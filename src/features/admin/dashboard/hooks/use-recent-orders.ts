import type { OrderStatus } from "@/features/admin/orders/constants";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export type RecentOrder = {
    id: string;
    number: number;
    status: OrderStatus;
    total: number;
    createdAt: string;
};

export const useRecentOrders = () =>
    useQuery({
        queryKey: ["orders", "dashboard", "recent"],
        queryFn: async ({ signal }) =>
            (
                await api.get<RecentOrder[]>(
                    "/api/admin/dashboard/recent-orders",
                    { signal },
                )
            ).data,
        staleTime: 30_000,
    });
