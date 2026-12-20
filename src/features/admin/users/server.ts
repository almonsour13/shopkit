import "server-only";

import type { AdminUser, AdminRoleOption } from "@/features/admin/users/types";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import { SUPER_ADMIN_ROLE_SLUG } from "@/shared/lib/permissions";

export const userListSelect = {
    id: true,
    name: true,
    username: true,
    isActive: true,
    deactivatedAt: true,
    lastLoginAt: true,
    createdAt: true,
    role: {
        select: { id: true, slug: true, name: true },
    },
} satisfies Prisma.UserSelect;

export type UserListRecord = Prisma.UserGetPayload<{
    select: typeof userListSelect;
}>;

export const roleOptionSelect = {
    id: true,
    slug: true,
    name: true,
    isSystem: true,
} satisfies Prisma.RoleSelect;

export type RoleOptionRecord = Prisma.RoleGetPayload<{
    select: typeof roleOptionSelect;
}>;

// The account named by ADMIN_USERNAME is the store owner's bootstrap account.
// It always keeps full access so the store can't lock itself out.
export const getOwnerUsername = () =>
    process.env.ADMIN_USERNAME?.trim().toLowerCase() || null;

export function toAdminUser(
    user: UserListRecord,
    ownerUsername: string | null = getOwnerUsername(),
): AdminUser {
    return {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role
            ? { id: user.role.id, slug: user.role.slug, name: user.role.name }
            : null,
        isActive: user.isActive,
        deactivatedAt: user.deactivatedAt?.toISOString() ?? null,
        lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
        createdAt: user.createdAt.toISOString(),
        isOwner: Boolean(ownerUsername && user.username === ownerUsername),
        isSuperAdmin: user.role?.slug === SUPER_ADMIN_ROLE_SLUG,
    };
}

export function toRoleOption(role: RoleOptionRecord): AdminRoleOption {
    return {
        id: role.id,
        slug: role.slug,
        name: role.name,
        isSystem: role.isSystem,
        isSuperAdmin: role.slug === SUPER_ADMIN_ROLE_SLUG,
    };
}

export const isActiveSuperAdminWhere = {
    isAdmin: true,
    isActive: true,
    role: { is: { slug: SUPER_ADMIN_ROLE_SLUG } },
} satisfies Prisma.UserWhereInput;

// Used to refuse demoting or deactivating the last active Super Admin.
export async function countOtherActiveSuperAdmins(excludeUserId: string) {
    return prisma.user.count({
        where: {
            ...isActiveSuperAdminWhere,
            id: { not: excludeUserId },
        },
    });
}
