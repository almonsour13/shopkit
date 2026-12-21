import "server-only";
import type { CurrentAdmin } from "@/features/auth/types";

export function recordOwnerWhere(admin: CurrentAdmin): Record<string, string> {
    if (admin.isSuperAdmin || admin.dataScopes.sales === "ALL") return {};
    if (admin.dataScopes.sales === "NONE") return { id: "__record_access_denied__" };
    return { createdById: admin.id };
}
export function canAccessOwnedRecord(admin: CurrentAdmin, ownerId: string | null): boolean {
    if (admin.isSuperAdmin || admin.dataScopes.sales === "ALL") return true;
    if (admin.dataScopes.sales === "NONE") return false;
    return ownerId === admin.id;
}
