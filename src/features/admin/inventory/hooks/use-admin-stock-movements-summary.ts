import { inventoryKeys } from "@/features/admin/inventory/query-keys";
import { api } from "@/shared/lib/api";
import type { StockMovementType } from "@/shared/types/stock-movement";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type AdminStockMovementsSummary = {
    total: number;
};

export function useAdminStockMovementsSummary() {
    const query = useQuery({
        queryKey: inventoryKeys.movementsSummary(),
        queryFn: async () => {
            const response = await api.get<{
                data: AdminStockMovementsSummary &
                    Record<StockMovementType, number>;
            }>("/api/admin/stock-movements/summary");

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
