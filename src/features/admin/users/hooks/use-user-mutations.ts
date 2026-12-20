"use client";

import { adminUserKeys } from "@/features/admin/users/query-keys";
import type {
    CreateUserInput,
    UpdateUserInput,
    UserStatusInput,
    ResetUserPasswordInput,
} from "@/features/admin/users/schema";
import type { AdminUser } from "@/features/admin/users/types";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateUserInput) =>
            (await api.post<AdminUser>("/api/admin/users", data)).data,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: adminUserKeys.all() }),
    });
}

export function useUpdateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: UpdateUserInput;
        }) =>
            (await api.patch<AdminUser>(`/api/admin/users/${id}`, data)).data,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: adminUserKeys.all() }),
    });
}

export function useSetUserStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: UserStatusInput;
        }) =>
            (
                await api.post<AdminUser>(`/api/admin/users/${id}/status`, data)
            ).data,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: adminUserKeys.all() }),
    });
}

export function useResetUserPassword() {
    return useMutation({
        mutationFn: async ({
            id,
            data,
        }: {
            id: string;
            data: ResetUserPasswordInput;
        }) =>
            (
                await api.post<{ success: boolean }>(
                    `/api/admin/users/${id}/password`,
                    data,
                )
            ).data,
    });
}
