import type { OrderStatus } from "@/features/admin/orders/constants";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { productKeys } from "@/features/admin/product";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UpdateOrderStatusInput = {
    number: number;
    status: OrderStatus;
    rejectionReason?: string;
};

export const useUpdateOrderStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            number,
            status,
            rejectionReason,
        }: UpdateOrderStatusInput) =>
            (
                await api.patch<{ number: number; status: OrderStatus }>(
                    `/api/admin/orders/${number}/status`,
                    { status, rejectionReason },
                )
            ).data,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: orderKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
    });
};
