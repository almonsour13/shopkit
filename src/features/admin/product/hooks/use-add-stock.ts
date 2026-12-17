import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/admin/product/query-keys";

export const useAddStock = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            quantity,
            note,
        }: {
            id: string;
            quantity: number;
            note: string;
        }) =>
            (
                await api.patch<{ id: string; stocks: number }>(
                    `/api/admin/products/${id}/stock`,
                    { amount: quantity, note },
                )
            ).data,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.all });
        },
    });
};
