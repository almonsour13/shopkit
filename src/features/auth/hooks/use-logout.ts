"use client";

import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.logout,
        onMutate: () =>
            queryClient.cancelQueries({ queryKey: authKeys.session() }),
        onSuccess: async () => {
            await queryClient.cancelQueries();
            queryClient.clear();
            queryClient.setQueryData(authKeys.session(), null);
        },
    });
}
