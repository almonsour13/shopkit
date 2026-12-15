import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OrderStatus } from "@/features/admin/orders/constants";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { productKeys } from "@/features/admin/product";

export const useUpdateOrderStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            number,
            status,
        }: {
            number: number;
            status: OrderStatus;
        }) =>
            (
                await api.patch<{ number: number; status: OrderStatus }>(
                    `/admin/orders/${number}/status`,
                    { status },
                )
            ).data,
        // orders: list, summary and detail. products: stock, history and dashboard.
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: orderKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
    });
};
