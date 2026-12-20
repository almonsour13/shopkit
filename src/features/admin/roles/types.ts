import type { PermissionKey } from "@/shared/lib/permissions";

export type AdminRole = {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    isSystem: boolean;
    isSuperAdmin: boolean;
    permissions: PermissionKey[];
    userCount: number;
};

export type AdminRolesResponse = {
    items: AdminRole[];
};
