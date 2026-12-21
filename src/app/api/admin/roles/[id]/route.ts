import { recordAudit } from "@/features/admin/audit-log/server";
import { roleSchema } from "@/features/admin/roles/schema";
import { roleSelect, toAdminRole } from "@/features/admin/roles/server";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { SUPER_ADMIN_ROLE_SLUG } from "@/shared/lib/permissions";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

type Ctx = { params: Promise<{ id: string }> };

const isCode = (e: unknown, code: string) =>
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function PATCH(req: Request, { params }: Ctx) {
    const log = logger.child({ route: "PATCH /api/admin/roles/:id" });
    const access = await requirePermission("roles.manage");
    if (!access.ok) return access.response;

    const { id } = await params;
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

    try {
        const existing = await prisma.role.findUnique({
            where: { id },
            select: {
                id: true,
                slug: true,
                name: true,
                isSystem: true,
                permissions: {
                    select: { permission: { select: { key: true } } },
                },
            },
        });
        if (!existing) return json({ message: "Role not found" }, 404);

        if (existing.slug === SUPER_ADMIN_ROLE_SLUG) {
            return json(
                {
                    message:
                        "Super Admin always has every permission and can't be changed",
                },
                409,
            );
        }
        if (existing.isSystem && name !== existing.name) {
            return json(
                { message: "Built-in roles can't be renamed" },
                409,
            );
        }

        const duplicate = await prisma.role.findFirst({
            where: {
                id: { not: id },
                name: { equals: name, mode: "insensitive" },
            },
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

        const role = await prisma.$transaction(async (tx) => {
            await tx.rolePermission.deleteMany({ where: { roleId: id } });
            const updated = await tx.role.update({
                where: { id },
                data: {
                    name,
                    description,
                    dataScopes: parsed.data.dataScopes,
                    permissions: {
                        create: permissions.map(({ id: permissionId }) => ({
                            permissionId,
                        })),
                    },
                },
                select: roleSelect,
            });

            const previous = new Set<string>(
                existing.permissions.map(({ permission }) => permission.key),
            );
            const next = new Set<string>(permissionKeys);

            await recordAudit(tx, access.admin, {
                action: "role.updated",
                entityType: "Role",
                entityId: id,
                summary: `Updated role ${name}`,
                metadata: {
                    nameFrom: existing.name,
                    nameTo: name,
                    permissionsAdded: permissionKeys
                        .filter((key) => !previous.has(key))
                        .sort(),
                    permissionsRemoved: [...previous]
                        .filter((key) => !next.has(key))
                        .sort(),
                },
            });

            return updated;
        });

        log.info("Role updated", { roleId: role.id, name: role.name });
        return json(toAdminRole(role));
    } catch (e) {
        if (isCode(e, "P2025")) {
            return json({ message: "Role not found" }, 404);
        }
        if (isCode(e, "P2002")) {
            return json(
                { message: "A role with this name already exists" },
                409,
            );
        }
        log.error("Failed to update role", { error: e, roleId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function DELETE(_req: Request, { params }: Ctx) {
    const log = logger.child({ route: "DELETE /api/admin/roles/:id" });
    const access = await requirePermission("roles.manage");
    if (!access.ok) return access.response;

    const { id } = await params;

    try {
        const role = await prisma.role.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                isSystem: true,
                permissions: {
                    select: { permission: { select: { key: true } } },
                },
                _count: { select: { users: true } },
            },
        });
        if (!role) return json({ message: "Role not found" }, 404);

        if (role.isSystem) {
            return json({ message: "Built-in roles can't be deleted" }, 409);
        }
        if (role._count.users > 0) {
            return json(
                {
                    message:
                        "Move the users on this role to another role first",
                },
                409,
            );
        }

        await prisma.role.delete({ where: { id } });

        await recordAudit(prisma, access.admin, {
            action: "role.deleted",
            entityType: "Role",
            entityId: role.id,
            summary: `Deleted role ${role.name}`,
            metadata: {
                permissions: role.permissions
                    .map(({ permission }) => permission.key)
                    .sort(),
            },
        });

        log.info("Role deleted", { roleId: role.id, name: role.name });
        return json({ ok: true });
    } catch (e) {
        if (isCode(e, "P2025")) {
            return json({ message: "Role not found" }, 404);
        }
        log.error("Failed to delete role", { error: e, roleId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}
