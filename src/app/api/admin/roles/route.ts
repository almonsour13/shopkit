import { recordAudit } from "@/features/admin/audit-log/server";
import { roleSchema } from "@/features/admin/roles/schema";
import {
    roleSelect,
    sortRoles,
    toAdminRole,
} from "@/features/admin/roles/server";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { slugify } from "@/shared/lib/utils";

const isCode = (e: unknown, code: string) =>
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/roles" });
    const access = await requirePermission("roles.view");
    if (!access.ok) return access.response;

    try {
        const roles = await prisma.role.findMany({
            select: roleSelect,
            orderBy: { name: "asc" },
        });

        return json({ items: sortRoles(roles.map(toAdminRole)) });
    } catch (e) {
        log.error("Failed to load roles", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function POST(req: Request) {
    const log = logger.child({ route: "POST /api/admin/roles" });
    const access = await requirePermission("roles.manage");
    if (!access.ok) return access.response;

    const parsed = roleSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
        return json(
            {
                message: parsed.error.issues[0]?.message ?? "Invalid data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            400,
        );
    }

    const name = parsed.data.name.trim();
    const description = parsed.data.description?.trim() || null;
    const permissionKeys = [...new Set(parsed.data.permissions)];
    const baseSlug = slugify(name);

    if (!baseSlug) {
        return json({ message: "Role name must contain letters or numbers" }, 400);
    }

    try {
        const duplicate = await prisma.role.findFirst({
            where: { name: { equals: name, mode: "insensitive" } },
            select: { id: true },
        });
        if (duplicate) {
            return json({ message: "A role with this name already exists" }, 409);
        }

        const permissions = await prisma.permission.findMany({
            where: { key: { in: permissionKeys } },
            select: { id: true },
        });
        if (permissions.length !== permissionKeys.length) {
            return json({ message: "Unknown permission" }, 400);
        }

        // different names can slug the same, so add -2, -3...
        const taken = new Set(
            (
                await prisma.role.findMany({
                    where: { slug: { startsWith: baseSlug.slice(0, 56) } },
                    select: { slug: true },
                })
            ).map((role) => role.slug),
        );
        let slug = baseSlug.slice(0, 64);
        for (let i = 2; taken.has(slug); i++) slug = `${baseSlug.slice(0, 60)}-${i}`;

        const role = await prisma.role.create({
            data: {
                slug,
                name,
                description,
                dataScopes: parsed.data.dataScopes,
                permissions: {
                    create: permissions.map(({ id }) => ({ permissionId: id })),
                },
            },
            select: roleSelect,
        });

        await recordAudit(prisma, access.admin, {
            action: "role.created",
            entityType: "Role",
            entityId: role.id,
            summary: `Created role ${role.name}`,
            metadata: { permissions: [...permissionKeys].sort() },
        });

        log.info("Role created", { roleId: role.id, name: role.name });
        return json(toAdminRole(role), 201);
    } catch (e) {
        if (isCode(e, "P2002")) {
            return json(
                { message: "A role with this name already exists. Try again." },
                409,
            );
        }
        log.error("Failed to create role", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
