// features/auth/types.ts
import type { PermissionKey } from "@/shared/lib/permissions";
import type { RoleDataScopes } from "@/shared/lib/data-scopes";

export type AuthRole = {
    id: string;
    slug: string;
    name: string;
};

export interface AuthUser {
    id: string;
    name: string;
    username: string;
    role: AuthRole | null;
    permissions: PermissionKey[];
    isSuperAdmin: boolean;
    dataScopes: RoleDataScopes;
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
