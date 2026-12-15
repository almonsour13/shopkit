"use client";

import { useRouter } from "next/navigation";
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type PropsWithChildren,
} from "react";
import { AUTH_PATHS } from "@/features/auth/constants";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogin } from "@/features/auth/hooks/use-login";
import { useLogout } from "@/features/auth/hooks/use-logout";
import type {
    AuthStatus,
    AuthUser,
    LoginCredentials,
} from "@/features/auth/types";
import { errorMessage } from "@/shared/lib/api";

type AuthContextValue = {
    user: AuthUser | null;
    status: AuthStatus;
    error: string | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
};

type AuthProviderProps = PropsWithChildren;

const AuthContext = createContext<AuthContextValue | null>(null);

export default function AuthProvider({ children }: AuthProviderProps) {
    const router = useRouter();
    const sessionQuery = useAuthSession();
    const loginMutation = useLogin();
    const logoutMutation = useLogout();
    const refetchSession = sessionQuery.refetch;
    const submitLogin = loginMutation.mutateAsync;
    const submitLogout = logoutMutation.mutateAsync;
    const [actionError, setActionError] = useState<string | null>(null);

    const user = sessionQuery.data ?? null;
    const status: AuthStatus = sessionQuery.isPending
        ? "loading"
        : sessionQuery.isError
          ? "error"
          : user
            ? "authenticated"
            : "unauthenticated";
    const error = actionError ??
        (sessionQuery.isError ? errorMessage(sessionQuery.error) : null);

    const refresh = useCallback(async () => {
        setActionError(null);
        await refetchSession();
    }, [refetchSession]);

    const login = useCallback(
        async (credentials: LoginCredentials) => {
            setActionError(null);

            try {
                await submitLogin(credentials);
            } catch (reason) {
                setActionError(errorMessage(reason));
                throw reason;
            }
        },
        [submitLogin],
    );

    const logout = useCallback(async () => {
        setActionError(null);

        try {
            await submitLogout();
        } catch (reason) {
            setActionError(errorMessage(reason));
            throw reason;
        }

        router.replace(AUTH_PATHS.login);
        router.refresh();
    }, [submitLogout, router]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            status,
            error,
            isAuthenticated: status === "authenticated",
            login,
            logout,
            refresh,
        }),
        [user, status, error, login, logout, refresh],
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider.");
    }
    return context;
}
