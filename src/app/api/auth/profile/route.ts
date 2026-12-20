import { updateProfileSchema } from "@/features/auth/schema";
import {
    createAuthSession,
    requireAdmin,
    sessionUserSelect,
    setAuthSessionCookie,
    toAuthUser,
} from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

// Lets any admin change their own display name from the Account page.
export async function PATCH(request: Request) {
    const log = logger.child({ route: "PATCH /api/auth/profile" });
    const admin = await requireAdmin();
    if (!admin) {
        return json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json({ message: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Check your name",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const user = await prisma.user.update({
            where: { id: admin.id },
            data: { name: parsed.data.name },
            select: sessionUserSelect,
        });

        const token = await createAuthSession(user.id, user.sessionVersion);
        log.info("Admin profile updated", { adminId: user.id });
        return setAuthSessionCookie(json({ user: toAuthUser(user) }), token);
    } catch (error) {
        log.error("Failed to update profile", { error, adminId: admin.id });
        return json(
            { message: "Unable to update your profile" },
            { status: 500 },
        );
    }
}
