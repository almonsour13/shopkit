import "server-only";

import {
    getAuditActionMeta,
    type AuditAction,
} from "@/features/admin/audit-log/constants";
import type { AuditLogEntry } from "@/features/admin/audit-log/types";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";

export type AuditActorInput = {
    id: string;
    name: string;
    username: string;
};

export type AuditEntityType =
    | "User"
    | "Role"
    | "Order"
    | "Product"
    | "Category";

export type AuditEntryInput = {
    action: AuditAction;
    entityType: AuditEntityType;
    entityId?: string | null;
    summary: string;
    metadata?: Prisma.InputJsonValue;
};

type AuditDb = PrismaClient | Prisma.TransactionClient;

// Pass the same client (or transaction) that performed the change so the
// activity and its audit entry succeed or roll back together.
export async function recordAudit(
    db: AuditDb,
    actor: AuditActorInput,
    entry: AuditEntryInput,
) {
    await db.auditLog.create({
        data: {
            actorId: actor.id,
            actorName: actor.name.slice(0, 100),
            actorUsername: actor.username.slice(0, 64),
            action: entry.action,
            entityType: entry.entityType,
            entityId: entry.entityId ?? null,
            summary: entry.summary.slice(0, 300),
            ...(entry.metadata !== undefined && { metadata: entry.metadata }),
        },
    });
}

export const auditLogSelect = {
    id: true,
    action: true,
    entityType: true,
    entityId: true,
    summary: true,
    metadata: true,
    actorId: true,
    actorName: true,
    actorUsername: true,
    createdAt: true,
} satisfies Prisma.AuditLogSelect;

export type AuditLogRecord = Prisma.AuditLogGetPayload<{
    select: typeof auditLogSelect;
}>;

export function toAuditLogEntry(row: AuditLogRecord): AuditLogEntry {
    const { category } = getAuditActionMeta(row.action);
    const metadata =
        row.metadata &&
        typeof row.metadata === "object" &&
        !Array.isArray(row.metadata)
            ? (row.metadata as Record<string, unknown>)
            : null;

    return {
        id: row.id,
        action: row.action,
        category,
        entityType: row.entityType,
        entityId: row.entityId,
        summary: row.summary,
        metadata,
        actor: {
            id: row.actorId,
            name: row.actorName,
            username: row.actorUsername,
        },
        createdAt: row.createdAt.toISOString(),
    };
}
