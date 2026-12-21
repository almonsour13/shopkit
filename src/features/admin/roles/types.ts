import type { PermissionKey } from "@/shared/lib/permissions";
import type { RoleDataScopes } from "@/shared/lib/data-scopes";

export type AdminRole = {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    isSystem: boolean;
    isSuperAdmin: boolean;
    permissions: PermissionKey[];
    dataScopes: RoleDataScopes;
    userCount: number;
};

export type AdminRolesResponse = {
    items: AdminRole[];
};
