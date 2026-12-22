import "server-only";
import type { CurrentAdmin } from "@/features/auth/types";
import type { Prisma } from "@/generated/prisma/client";

export function recordOwnerWhere(admin: CurrentAdmin): Prisma.OrderWhereInput {
    if (admin.isSuperAdmin || admin.dataScopes.sales === "ALL") return {};
    if (admin.dataScopes.sales === "NONE") return { id: "__record_access_denied__" };
    return { OR: [{ createdById: admin.id }, { createdById: null, reviewedById: admin.id }] };
}
export function canAccessOwnedRecord(admin: CurrentAdmin, ownerId: string | null, reviewerId: string | null): boolean {
    if (admin.isSuperAdmin || admin.dataScopes.sales === "ALL") return true;
    if (admin.dataScopes.sales === "NONE") return false;
    return ownerId === admin.id || (ownerId === null && reviewerId === admin.id);
}
