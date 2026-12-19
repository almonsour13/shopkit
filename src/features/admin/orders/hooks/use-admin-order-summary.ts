import { api } from "@/shared/lib/api";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { useQuery } from "@tanstack/react-query";

export type AdminOrderSummary = {
    total: number;
    PENDING: number;
    APPROVED: number;
    COMPLETED: number;
    REJECTED: number;
    CANCELLED: number;
    VOIDED: number;
};

type Options = {
    /** Refetch this often (ms) while the tab is open. Off by default. */
    pollMs?: number;
};

export function useAdminOrderSummary({ pollMs }: Options = {}) {
    const query = useQuery({
        queryKey: orderKeys.summary(),
        refetchInterval: pollMs,
        queryFn: async () => {
            const response = await api.get<{ data: AdminOrderSummary }>(
                "/api/admin/orders/summary",
            );

            return response.data.data;
        },
    });

    return {
        data: query.data,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
