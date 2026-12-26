import { getAdminActivity } from "@/features/admin/account";
import { recordAudit } from "@/features/admin/audit-log/server";
import { updateUserSchema } from "@/features/admin/users/schema";
import {
    getOwnerUsername,
    toAdminUser,
    userListSelect,
} from "@/features/admin/users/server";
import { requireAdminApi } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

type Ctx = { params: Promise<{ id: string }> };

const isCode = (e: unknown, code: string) =>
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function GET(_req: Request, { params }: Ctx) {
    const log = logger.child({ route: "GET /api/admin/users/:id" });
    const access = await requireAdminApi();
    if (!access.ok) return access.response;

    const { id } = await params;

    try {
        const user = await prisma.user.findUnique({
            where: { id },
            select: userListSelect,
        });
        if (!user) return json({ message: "User not found" }, 404);

        const activity = await getAdminActivity(user.id);

        return json({
            ...toAdminUser(user),
            activity: {
                ...activity,
                lastActiveAt: activity.lastActiveAt?.toISOString() ?? null,
            },
        });
    } catch (e) {
        log.error("Failed to load user", { error: e, userId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function PATCH(req: Request, { params }: Ctx) {
    const log = logger.child({ route: "PATCH /api/admin/users/:id" });
    const access = await requireAdminApi();
    if (!access.ok) return access.response;

    const { id } = await params;
    const parsed = updateUserSchema.safeParse(
        await req.json().catch(() => null),
    );
    if (!parsed.success) {
        return json(
            {
                message: parsed.error.issues[0]?.message ?? "Invalid data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            400,
        );
    }
    const { name, username } = parsed.data;

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                username: true,
            },
        });
        if (!target) return json({ message: "User not found" }, 404);

        const owner = getOwnerUsername();
        const isOwner = Boolean(owner && target.username === owner);

        if (isOwner && username !== target.username) {
            return json(
                { message: "The primary owner's username can't be changed" },
                409,
            );
        }

        const duplicate = await prisma.user.findFirst({
            where: { id: { not: id }, username },
            select: { id: true },
        });
        if (duplicate) {
            return json({ message: "That username is already taken" }, 409);
        }

        const updated = await prisma.user.update({
            where: { id },
            data: { name, username },
            select: userListSelect,
        });

        await recordAudit(prisma, access.admin, {
            action: "user.updated",
            entityType: "User",
            entityId: updated.id,
            summary: `Updated user ${updated.name} (@${updated.username})`,
            metadata: {
                nameFrom: target.name,
                nameTo: updated.name,
                usernameFrom: target.username,
                usernameTo: updated.username,
            },
        });

        log.info("User updated", {
            userId: updated.id,
            username: updated.username,
        });
        return json(toAdminUser(updated));
    } catch (e) {
        if (isCode(e, "P2025")) {
            return json({ message: "User not found" }, 404);
        }
        if (isCode(e, "P2002")) {
            return json({ message: "That username is already taken" }, 409);
        }
        log.error("Failed to update user", { error: e, userId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}
