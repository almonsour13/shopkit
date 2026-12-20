import type { AuditLogQuery } from "@/features/admin/audit-log/types";

export const auditLogKeys = {
    all: () => ["admin", "audit-log"] as const,
    list: (query: AuditLogQuery) =>
        [...auditLogKeys.all(), "list", query] as const,
};
