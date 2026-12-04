import { api } from "@/shared/lib/api";
import type { AuthUser } from "./components/auth-provider";

export interface LoginResponse {
    user: AuthUser;
}

export const authApi = {
    login: (username: string, password: string) =>
        api
            .post<LoginResponse>("/api/auth/login", { username, password })
            .then((r) => r.data),
    me: () =>
        api
            .get<{ user: AuthUser | null }>("/api/auth/session")
            .then((r) => r.data.user),
    logout: () => api.post("/api/auth/logout"),
};
