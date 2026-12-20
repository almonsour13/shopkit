import { recordAudit } from "@/features/admin/audit-log/server";
import { userStatusSchema } from "@/features/admin/users/schema";
import {
    countOtherActiveSuperAdmins,
    getOwnerUsername,
    toAdminUser,
    userListSelect,
} from "@/features/admin/users/server";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { SUPER_ADMIN_ROLE_SLUG } from "@/shared/lib/permissions";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
    const log = logger.child({ route: "POST /api/admin/users/:id/status" });
    const access = await requirePermission("users.manage");
    if (!access.ok) return access.response;

    const { id } = await params;
    const parsed = userStatusSchema.safeParse(
        await req.json().catch(() => null),
    );
    if (!parsed.success) {
        return json(
            { message: parsed.error.issues[0]?.message ?? "Invalid data" },
            400,
        );
    }
    const { isActive } = parsed.data;

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                username: true,
                isActive: true,
                role: { select: { slug: true } },
            },
        });
        if (!target) return json({ message: "User not found" }, 404);

        if (!isActive) {
            if (target.id === access.admin.id) {
                return json(
                    { message: "You can't deactivate your own account" },
                    409,
                );
            }

            const owner = getOwnerUsername();
            if (owner && target.username === owner) {
                return json(
                    {
                        message:
                            "The primary owner account can't be deactivated",
                    },
                    409,
                );
            }

            if (
                target.isActive &&
                target.role?.slug === SUPER_ADMIN_ROLE_SLUG &&
                (await countOtherActiveSuperAdmins(target.id)) === 0
            ) {
                return json(
                    { message: "At least one active Super Admin is required" },
                    409,
                );
            }
        }

        const updated = await prisma.user.update({
            where: { id },
            data: {
                isActive,
                deactivatedAt: isActive ? null : new Date(),
                // Deactivation signs the account out everywhere immediately.
                ...(isActive ? {} : { sessionVersion: { increment: 1 } }),
            },
            select: userListSelect,
        });

        await recordAudit(prisma, access.admin, {
            action: isActive ? "user.activated" : "user.deactivated",
            entityType: "User",
            entityId: updated.id,
            summary: `${isActive ? "Reactivated" : "Deactivated"} user ${updated.name} (@${updated.username})`,
            metadata: {
                previousStatus: target.isActive ? "Active" : "Deactivated",
                status: isActive ? "Active" : "Deactivated",
            },
        });

        log.info("User status updated", {
            userId: updated.id,
            username: updated.username,
            isActive,
        });
        return json(toAdminUser(updated));
    } catch (e) {
        if (
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2025"
        ) {
            return json({ message: "User not found" }, 404);
        }
        log.error("Failed to update user status", { error: e, userId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}
