"use client";

import { authApi } from "@/features/auth/api";
import { errorMessage } from "@/shared/lib/api";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type PropsWithChildren,
} from "react";

export interface AuthUser {
    id: string;
    name: string;
    username: string;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export type AuthStatus =
    | "loading"
    | "authenticated"
    | "unauthenticated"
    | "error";

interface AuthContextValue {
    user: AuthUser | null;
    status: AuthStatus;
    error: string | null;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>("loading");
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        setStatus("loading");
        setError(null);

        try {
            const currentUser = await authApi.me();
            setUser(currentUser);
            setStatus(currentUser ? "authenticated" : "unauthenticated");
        } catch (reason) {
            setUser(null);
            setStatus("error");
            setError(errorMessage(reason));
        }
    }, []);

    const login = useCallback(async (credentials: LoginCredentials) => {
        setStatus("loading");
        setError(null);

        try {
            const { user: authenticatedUser } = await authApi.login(
                credentials.username,
                credentials.password,
            );
            setUser(authenticatedUser);
            setStatus("authenticated");
        } catch (reason) {
            setStatus("error");
            setError(errorMessage(reason));
            throw reason;
        }
    }, []);

    const logout = useCallback(async () => {
        setError(null);

        try {
            await authApi.logout();
            setUser(null);
            setStatus("unauthenticated");
        } catch (reason) {
            setError(errorMessage(reason));
            throw reason;
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        authApi
            .me()
            .then((currentUser) => {
                if (!isMounted) return;
                setUser(currentUser);
                setStatus(currentUser ? "authenticated" : "unauthenticated");
            })
            .catch((reason: unknown) => {
                if (!isMounted) return;
                setUser(null);
                setStatus("error");
                setError(errorMessage(reason));
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const value = useMemo(
        () => ({ user, status, error, login, logout, refresh }),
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
