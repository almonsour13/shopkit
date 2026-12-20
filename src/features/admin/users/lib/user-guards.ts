import type { AdminUser } from "@/features/admin/users/types";

// Mirrors the protections enforced by the users API routes, so buttons are
// disabled with the same rules the server applies.
export const isLastActiveSuperAdmin = (
    user: AdminUser,
    users: AdminUser[],
): boolean =>
    user.isActive &&
    user.isSuperAdmin &&
    users.filter((candidate) => candidate.isActive && candidate.isSuperAdmin)
        .length <= 1;

export const canManageUserStatus = (
    user: AdminUser,
    users: AdminUser[],
    currentUserId: string,
): boolean => {
    if (user.id === currentUserId) return false;
    if (user.isOwner && user.isActive) return false;
    if (user.isActive && isLastActiveSuperAdmin(user, users)) return false;
    return true;
};

export const canResetPasswordForUser = (
    user: AdminUser,
    currentUserId: string,
): boolean => user.id !== currentUserId && !user.isOwner;
