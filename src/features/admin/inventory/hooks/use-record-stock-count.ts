import { inventoryKeys } from "@/features/admin/inventory/query-keys";
import { productKeys } from "@/features/admin/product/query-keys";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type StockCountInput = {
    id: string;
    countedStock: number;
    expectedStock: number;
    note?: string;
};

export function useRecordStockCount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, countedStock, expectedStock, note }: StockCountInput) =>
            (await api.patch<{ stocks: number }>(`/api/admin/products/${id}/stock`, {
                countedStock,
                expectedStock,
                note,
            })).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
            queryClient.invalidateQueries({ queryKey: productKeys.all });
        },
    });
}
