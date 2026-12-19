"use client";

import { authApi } from "@/features/auth/api";
import { authKeys } from "@/features/auth/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: (name: string) => authApi.updateProfile(name),
        onSuccess: (user) => {
            // the sidebar and header read the session, the page reads the server
            queryClient.setQueryData(authKeys.session(), user);
            router.refresh();
        },
    });
}
