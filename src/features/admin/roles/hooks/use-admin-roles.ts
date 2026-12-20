"use client";

import type { RoleFormValues } from "@/features/admin/roles/schema";
import { adminRoleKeys } from "@/features/admin/roles/query-keys";
import type {
    AdminRole,
    AdminRolesResponse,
} from "@/features/admin/roles/types";
import { adminUserKeys } from "@/features/admin/users";
import { api } from "@/shared/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useAdminRoles() {
    return useQuery({
        queryKey: adminRoleKeys.list(),
        queryFn: async ({ signal }) =>
            (await api.get<AdminRolesResponse>("/api/admin/roles", { signal }))
                .data,
        staleTime: 30_000,
    });
}

function useInvalidateRoles() {
    const queryClient = useQueryClient();

    // The Users page lists role names in its picker, so refresh both.
    return () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: adminRoleKeys.all() }),
            queryClient.invalidateQueries({ queryKey: adminUserKeys.all() }),
        ]);
}

export function useCreateRole() {
    const invalidate = useInvalidateRoles();

    return useMutation({
        mutationFn: async (data: RoleFormValues) =>
            (await api.post<AdminRole>("/api/admin/roles", data)).data,
        onSuccess: () => invalidate(),
    });
}

export function useUpdateRole() {
    const invalidate = useInvalidateRoles();

    return useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: RoleFormValues;
        }) => (await api.patch<AdminRole>(`/api/admin/roles/${id}`, data)).data,
        onSuccess: () => invalidate(),
    });
}

export function useDeleteRole() {
    const invalidate = useInvalidateRoles();

    return useMutation({
        mutationFn: async (id: string) =>
            (await api.delete(`/api/admin/roles/${id}`)).data,
        onSuccess: () => invalidate(),
    });
}
