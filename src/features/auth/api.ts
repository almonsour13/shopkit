// features/auth/api.ts
import { api } from "@/shared/lib/api";
import type { AuthUser } from "@/features/auth/types";

export interface LoginResponse {
    user: AuthUser;
}

export const authApi = {
    login: (username: string, password: string) =>
        api
            .post<LoginResponse>("/api/auth/login", { username, password })
            .then((r) => r.data),
    me: (signal?: AbortSignal) =>
        api
            .get<{ user: AuthUser | null }>("/api/auth/session", { signal })
            .then((r) => r.data.user),
    logout: () => api.post("/api/auth/logout").then((r) => r.data),
    changePassword: (currentPassword: string, newPassword: string) =>
        api
            .post("/api/auth/password", {
                currentPassword,
                newPassword,
                confirmPassword: newPassword,
            })
            .then((r) => r.data),
};
