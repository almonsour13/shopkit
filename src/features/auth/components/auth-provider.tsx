// features/auth/components/auth-provider.tsx
"use client";

import { authApi } from "@/features/auth/api";
import type {
    AuthStatus,
    AuthUser,
    LoginCredentials,
} from "@/features/auth/types";
import { errorMessage } from "@/shared/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type PropsWithChildren,
} from "react";

// re-exported so existing imports keep working
export type { AuthStatus, AuthUser, LoginCredentials };

const LOGIN_PATH = "/login";

interface AuthContextValue {
    user: AuthUser | null;
    status: AuthStatus;
    error: string | null;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    /** re-checks the session without flashing the loading state */
    refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export default function AuthProvider({ children }: PropsWithChildren) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [user, setUser] = useState<AuthUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>("loading");
    const [error, setError] = useState<string | null>(null);

    // lets login/logout invalidate a session check that is still in flight,
    // so a slow response can't overwrite newer state
    const requestId = useRef(0);

    const load = useCallback(async (silent: boolean) => {
        const id = ++requestId.current;
        if (!silent) setStatus("loading");
        setError(null);

        try {
            const currentUser = await authApi.me();
            if (id !== requestId.current) return;
            setUser(currentUser);
            setStatus(currentUser ? "authenticated" : "unauthenticated");
        } catch (reason) {
            if (id !== requestId.current) return;
            setUser(null);
            setStatus("error");
            setError(errorMessage(reason));
        }
    }, []);

    const refresh = useCallback(() => load(true), [load]);

    const login = useCallback(async (credentials: LoginCredentials) => {
        requestId.current++;
        setError(null);

        try {
            const { user: authenticatedUser } = await authApi.login(
                credentials.username,
                credentials.password,
            );
            setUser(authenticatedUser);
            setStatus("authenticated");
        } catch (reason) {
            // the form shows this error; global status stays as it was
            setError(errorMessage(reason));
            throw reason;
        }
    }, []);

    const logout = useCallback(async () => {
        requestId.current++;
        setError(null);

        try {
            await authApi.logout();
        } catch (reason) {
            setError(errorMessage(reason));
            throw reason;
        }

        // stop in-flight requests and drop cached admin data, so the next
        // person to sign in on this tab never sees it
        await queryClient.cancelQueries();
        queryClient.clear();

        setUser(null);
        setStatus("unauthenticated");

        // leave the admin area, then re-run server components with the
        // cleared cookie
        router.replace(LOGIN_PATH);
        router.refresh();
    }, [queryClient, router]);

    useEffect(() => {
        // The async session check intentionally updates React state after its request resolves.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(false);
        const requestIdRef = requestId;
        return () => {
            requestIdRef.current++;
        };
    }, [load]);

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
