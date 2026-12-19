"use client";

import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import type { UpdateOrderPayload } from "@/features/admin/orders/lib/order-edit";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UpdateOrderInput = {
    number: number;
    data: UpdateOrderPayload;
};

export function useUpdateOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ number, data }: UpdateOrderInput) =>
            (
                await api.patch<AdminOrderDetails>(
                    `/api/admin/orders/${number}`,
                    data,
                )
            ).data,
        onSuccess: (order) => {
            queryClient.setQueryData(orderKeys.detail(order.number), order);
            queryClient.invalidateQueries({ queryKey: orderKeys.all });
        },
        onError: (_error, variables) => {
            queryClient.invalidateQueries({
                queryKey: orderKeys.detail(variables.number),
            });
        },
    });
}
