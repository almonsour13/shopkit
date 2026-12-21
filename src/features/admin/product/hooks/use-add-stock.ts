import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/admin/product/query-keys";
import { inventoryKeys } from "@/features/admin/inventory/query-keys";

export const useAddStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            variantId,
            quantity,
            note,
        }: {
            /** Product id or slug. */
            id: string;
            variantId?: string;
            quantity: number;
            note: string;
        }) =>
            (
                await api.patch<{ id: string; stocks: number; variantId?: string }>(
                    `/api/admin/products/${id}/stock`,
                    { amount: quantity, note, ...(variantId ? { variantId } : {}) },
                )
            ).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.all });
            queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
        },
    });
};
