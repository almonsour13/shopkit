import type {
    AuditAction,
    AuditCategory,
    AuditDateRange,
} from "@/features/admin/audit-log/constants";

export type AuditLogActor = {
    // Null once the admin account has been deleted; name and username remain.
    id: string | null;
    name: string;
    username: string;
};

export type AuditLogEntry = {
    id: string;
    action: string;
    category: AuditCategory;
    entityType: string;
    entityId: string | null;
    summary: string;
    metadata: Record<string, unknown> | null;
    actor: AuditLogActor;
    createdAt: string;
};

export type AuditLogPageMeta = {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
};

export type AuditLogResponse = {
    data: AuditLogEntry[];
    meta: AuditLogPageMeta;
};

export type AuditLogQuery = {
    category: AuditCategory | "all";
    action: AuditAction | "all";
    range: AuditDateRange;
    search: string;
    page: number;
    pageSize: number;
};
