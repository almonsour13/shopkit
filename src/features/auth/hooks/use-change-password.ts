"use client";

import { authApi } from "@/features/auth/api";
import type { ChangePasswordInput } from "@/features/auth/schema";
import { useMutation } from "@tanstack/react-query";

type ChangePasswordRequest = Pick<
    ChangePasswordInput,
    "currentPassword" | "newPassword"
>;

export function useChangePassword() {
    return useMutation({
        mutationFn: ({ currentPassword, newPassword }: ChangePasswordRequest) =>
            authApi.changePassword(currentPassword, newPassword),
    });
}
