"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { hasPermission, type PermissionKey } from "@/shared/lib/permissions";

// Client-side visibility check. The same permission is always enforced again
// on the server by the matching API route and page.
export function useHasPermission(permission: PermissionKey) {
    const { user } = useAuth();
    return hasPermission(user?.permissions, permission);
}
