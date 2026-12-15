"use client";

import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/query-keys";
import type { LoginCredentials } from "@/features/auth/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ username, password }: LoginCredentials) =>
            authApi.login(username, password),
        onMutate: () =>
            queryClient.cancelQueries({ queryKey: authKeys.session() }),
        onSuccess: ({ user }) => {
            queryClient.setQueryData(authKeys.session(), user);
        },
    });
}
