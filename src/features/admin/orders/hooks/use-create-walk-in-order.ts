"use client";

import { orderKeys } from "@/features/admin/orders/query-keys";
import type { CreateWalkInOrderInput } from "@/features/admin/orders/schema";
import { productKeys } from "@/features/catalog/query-keys";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type CreatedWalkInOrder = {
    id: string;
    number: number;
    total: number;
    status: "COMPLETED";
    source: "WALK_IN";
};

export function useCreateWalkInOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreateWalkInOrderInput) =>
            (
                await api.post<CreatedWalkInOrder>("/api/admin/orders", input)
            ).data,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: orderKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
        // New: a stock conflict means the product list on screen is stale, so
        // refresh it and the picker shows the real quantities again.
        onError: () =>
            queryClient.invalidateQueries({ queryKey: productKeys.all }),
    });
}
