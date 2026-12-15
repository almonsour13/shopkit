"use client";

import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/query-keys";
import { useQuery } from "@tanstack/react-query";

export function useAuthSession() {
    return useQuery({
        queryKey: authKeys.session(),
        queryFn: ({ signal }) => authApi.me(signal),
        retry: false,
        refetchOnWindowFocus: false,
    });
}
