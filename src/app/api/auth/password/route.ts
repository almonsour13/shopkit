import bcrypt from "bcryptjs";
import { changePasswordSchema } from "@/features/auth/schema";
import {
    createAuthSession,
    requireAdmin,
    setAuthSessionCookie,
} from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/auth/password" });
    const admin = await requireAdmin();
    if (!admin) {
        return json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body" },
            { status: 400 },
        );
    }

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Check your password fields",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: admin.id },
            select: { password: true },
        });

        if (
            !user ||
            !(await bcrypt.compare(parsed.data.currentPassword, user.password))
        ) {
            log.warn("Password change rejected: current password is incorrect", {
                adminId: admin.id,
            });
            return json(
                { message: "Current password is incorrect" },
                { status: 401 },
            );
        }

        const updatedUser = await prisma.user.update({
            where: { id: admin.id },
            data: {
                password: await bcrypt.hash(parsed.data.newPassword, 12),
                // signs out every other device
                sessionVersion: { increment: 1 },
            },
            select: { sessionVersion: true },
        });

        const token = await createAuthSession(admin.id, updatedUser.sessionVersion);
        log.info("Admin password changed", { adminId: admin.id });
        return setAuthSessionCookie(json({ success: true }), token);
    } catch (error) {
        log.error("Failed to change password", { error, adminId: admin.id });
        return json(
            { message: "Unable to change your password" },
            { status: 500 },
        );
    }
}
