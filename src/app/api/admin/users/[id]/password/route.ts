import bcrypt from "bcryptjs";
import { recordAudit } from "@/features/admin/audit-log/server";
import { resetUserPasswordSchema } from "@/features/admin/users/schema";
import { getOwnerUsername } from "@/features/admin/users/server";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
    const log = logger.child({ route: "POST /api/admin/users/:id/password" });
    const access = await requirePermission("users.manage");
    if (!access.ok) return access.response;

    const { id } = await params;
    const parsed = resetUserPasswordSchema.safeParse(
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

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, username: true },
        });
        if (!target) return json({ message: "User not found" }, 404);

        if (target.id === access.admin.id) {
            return json(
                { message: "Use the Account page to change your own password" },
                409,
            );
        }

        const owner = getOwnerUsername();
        if (owner && target.username === owner) {
            return json(
                {
                    message:
                        "The primary owner's password can only be changed from their Account page",
                },
                409,
            );
        }

        await prisma.user.update({
            where: { id },
            data: {
                password: await bcrypt.hash(parsed.data.newPassword, 12),
                // A reset password must not leave old sessions signed in.
                sessionVersion: { increment: 1 },
            },
        });

        await recordAudit(prisma, access.admin, {
            action: "user.password_reset",
            entityType: "User",
            entityId: target.id,
            summary: `Reset password for ${target.name} (@${target.username})`,
        });

        log.info("User password reset", {
            userId: target.id,
            username: target.username,
        });
        return json({ success: true });
    } catch (e) {
        if (
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2025"
        ) {
            return json({ message: "User not found" }, 404);
        }
        log.error("Failed to reset user password", { error: e, userId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}
