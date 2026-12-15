import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/admin/product/query-keys";

export const useAddStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            quantity,
        }: {
            id: string;
            quantity: number;
        }) =>
            (
                await api.patch<{ id: string; stocks: number }>(
                    `/api/admin/products/${id}/stock`,
                    { amount: quantity },
                )
            ).data,
        // Refreshes the list and the details page (keys start with "products").
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.all });
        },
    });
};
