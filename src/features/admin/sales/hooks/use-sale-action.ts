"use client";

import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { orderKeys } from "@/features/admin/orders";
import { productKeys } from "@/features/admin/product";
import { salesKeys } from "@/features/admin/sales/query-keys";
import type { SaleAction } from "@/features/admin/sales/types";

export function useSaleAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ number, action, reason }: { number: number; action: SaleAction; reason?: string }) =>
            (await api.post<{ number: number; action: SaleAction }>(
                `/api/admin/sales/${number}/actions`,
                { action, ...(action === "VOID" ? { reason } : {}) },
            )).data,
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: salesKeys.all }),
            queryClient.invalidateQueries({ queryKey: orderKeys.all }),
            queryClient.invalidateQueries({ queryKey: productKeys.all }),
        ]),
    });
}
