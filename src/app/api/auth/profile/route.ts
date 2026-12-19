import { updateProfileSchema } from "@/features/auth/schema";
import {
    createAuthSession,
    requireAdmin,
    setAuthSessionCookie,
} from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

// New: lets the admin change their display name from the Account page.
export async function PATCH(request: Request) {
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
            select: { id: true, name: true, username: true, updatedAt: true },
        });

        // Sessions are tied to updatedAt, which just changed. Re-issue this
        // device's session so it stays signed in; other devices sign out.
        const token = await createAuthSession(user.id, user.updatedAt);
        return setAuthSessionCookie(
            json({
                user: { id: user.id, name: user.name, username: user.username },
            }),
            token,
        );
    } catch (error) {
        console.error("PATCH /api/auth/profile:", error);
        return json(
            { message: "Unable to update your profile" },
            { status: 500 },
        );
    }
}
