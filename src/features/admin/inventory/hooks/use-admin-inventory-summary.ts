import { api } from "@/shared/lib/api";
import { inventoryKeys } from "@/features/admin/inventory/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type AdminInventorySummary = {
    total: number;
    attention: number;
    out: number;
    low: number;
};

export function useAdminInventorySummary() {
    const query = useQuery({
        queryKey: inventoryKeys.summary(),
        queryFn: async () => {
            const response = await api.get<{ data: AdminInventorySummary }>(
                "/api/admin/inventory/summary",
            );

            return response.data.data;
        },
        placeholderData: keepPreviousData,
    });

    return {
        data: query.data,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
