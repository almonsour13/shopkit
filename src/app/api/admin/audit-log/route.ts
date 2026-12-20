import {
    AUDIT_ACTIONS,
    AUDIT_ACTION_VALUES,
    AUDIT_CATEGORY_VALUES,
    type AuditCategory,
} from "@/features/admin/audit-log/constants";
import {
    auditLogSelect,
    toAuditLogEntry,
} from "@/features/admin/audit-log/server";
import { requirePermission } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const querySchema = z.object({
    category: z.enum(AUDIT_CATEGORY_VALUES).optional(),
    action: z.enum(AUDIT_ACTION_VALUES).optional(),
    search: z.string().trim().max(100).default(""),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const actionsInCategory = (category: AuditCategory) =>
    (Object.entries(AUDIT_ACTIONS) as [string, { category: AuditCategory }][])
        .filter(([, meta]) => meta.category === category)
        .map(([action]) => action);

export async function GET(req: Request) {
    const log = logger.child({ route: "GET /api/admin/audit-log" });
    const access = await requirePermission("audit.view");
    if (!access.ok) return access.response;

    const parsed = querySchema.safeParse(
        Object.fromEntries(new URL(req.url).searchParams),
    );
    if (!parsed.success) {
        return json(
            { message: parsed.error.issues[0]?.message ?? "Invalid filters" },
            400,
        );
    }

    const { category, action, search, from, to, page, pageSize } = parsed.data;

    if (category && action && AUDIT_ACTIONS[action].category !== category) {
        return json({ message: "Choose a valid action for this category" }, 400);
    }
    if (from && to && from > to) {
        return json({ message: "The start date must be before the end date" }, 400);
    }

    const createdAt: Prisma.DateTimeFilter | undefined =
        from || to
            ? { ...(from && { gte: from }), ...(to && { lte: to }) }
            : undefined;

    const where: Prisma.AuditLogWhereInput = {
        ...(action
            ? { action }
            : category
              ? { action: { in: actionsInCategory(category) } }
              : {}),
        ...(search && {
            OR: [
                { summary: { contains: search, mode: "insensitive" } },
                { actorName: { contains: search, mode: "insensitive" } },
                { actorUsername: { contains: search, mode: "insensitive" } },
                { entityId: { contains: search, mode: "insensitive" } },
            ],
        }),
        ...(createdAt && { createdAt }),
    };

    try {
        const [rows, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: auditLogSelect,
            }),
            prisma.auditLog.count({ where }),
        ]);

        return json({
            data: rows.map(toAuditLogEntry),
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
        });
    } catch (error) {
        log.error("Failed to load audit log", { error, page, pageSize });
        return json({ message: "Something went wrong" }, 500);
    }
}
