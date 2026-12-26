// features/auth/types.ts
export interface AuthUser {
    id: string;
    name: string;
    username: string;
}

export type CurrentAdmin = AuthUser & {
    createdAt: Date;
};

export interface LoginCredentials {
    username: string;
    password: string;
}

export type AuthStatus =
    | "loading"
    | "authenticated"
    | "unauthenticated"
    | "error";
