import "server-only";

import type { AdminRole } from "@/features/admin/roles/types";
import type { Prisma } from "@/generated/prisma/client";
import {
    ALL_PERMISSION_KEYS,
    SUPER_ADMIN_ROLE_SLUG,
    normalizePermissions,
} from "@/shared/lib/permissions";
import { ALL_ROLE_DATA_SCOPES, normalizeRoleDataScopes } from "@/shared/lib/data-scopes";

export const roleSelect = {
    id: true,
    slug: true,
    name: true,
    description: true,
    isSystem: true,
    dataScopes: true,
    permissions: {
        select: { permission: { select: { key: true } } },
    },
    _count: { select: { users: true } },
} satisfies Prisma.RoleSelect;

export type RoleRecord = Prisma.RoleGetPayload<{
    select: typeof roleSelect;
}>;

export function toAdminRole(role: RoleRecord): AdminRole {
    const isSuperAdmin = role.slug === SUPER_ADMIN_ROLE_SLUG;
    const granted = role.permissions.map(({ permission }) => permission.key);

    return {
        id: role.id,
        slug: role.slug,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        isSuperAdmin,
        permissions: isSuperAdmin
            ? [...ALL_PERMISSION_KEYS]
            : normalizePermissions(granted),
        dataScopes: isSuperAdmin ? { ...ALL_ROLE_DATA_SCOPES } : normalizeRoleDataScopes(role.dataScopes),
        userCount: role._count.users,
    };
}

// Super Admin first, then the other built-in roles, then custom roles.
export function sortRoles(roles: AdminRole[]): AdminRole[] {
    return [...roles].sort((a, b) => {
        if (a.isSuperAdmin !== b.isSuperAdmin) return a.isSuperAdmin ? -1 : 1;
        if (a.isSystem !== b.isSystem) return a.isSystem ? -1 : 1;
        return a.name.localeCompare(b.name);
    });
}
