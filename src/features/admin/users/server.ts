import "server-only";

import type { AdminUser } from "@/features/admin/users/types";
import type { Prisma } from "@/generated/prisma/client";

export const userListSelect = {
    id: true,
    name: true,
    username: true,
    isActive: true,
    deactivatedAt: true,
    lastLoginAt: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

export type UserListRecord = Prisma.UserGetPayload<{
    select: typeof userListSelect;
}>;

// The account named by ADMIN_USERNAME is the store owner's bootstrap account.
// It is protected from deactivation and password resets from the Users page.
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
        isActive: user.isActive,
        deactivatedAt: user.deactivatedAt?.toISOString() ?? null,
        lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
        createdAt: user.createdAt.toISOString(),
        isOwner: Boolean(ownerUsername && user.username === ownerUsername),
    };
}
