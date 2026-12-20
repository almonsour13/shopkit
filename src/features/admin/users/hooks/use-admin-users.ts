"use client";

import { adminUserKeys } from "@/features/admin/users/query-keys";
import type {
    AdminUserDetails,
    AdminUsersResponse,
} from "@/features/admin/users/types";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useAdminUsers() {
    return useQuery({
        queryKey: adminUserKeys.list(),
        queryFn: async ({ signal }) =>
            (await api.get<AdminUsersResponse>("/api/admin/users", { signal }))
                .data,
        staleTime: 30_000,
    });
}

export function useAdminUserDetails(userId: string | null) {
    return useQuery({
        queryKey: adminUserKeys.detail(userId ?? ""),
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminUserDetails>(`/api/admin/users/${userId}`, {
                    signal,
                })
            ).data,
        enabled: Boolean(userId),
        staleTime: 30_000,
    });
}
