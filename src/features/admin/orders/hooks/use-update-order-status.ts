import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OrderStatus } from "../constants";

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
                queryClient.invalidateQueries({ queryKey: ["orders"] }),
                queryClient.invalidateQueries({ queryKey: ["products"] }),
            ]),
    });
};
