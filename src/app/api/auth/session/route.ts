import { io } from "next/cache";
import { getCurrentAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";

export async function GET() {
    const log = logger.child({ route: "GET /api/auth/session" });
    await io();

    try {
        const admin = await getCurrentAdmin();
        if (!admin) return json({ user: null });

        return json({
            user: {
                id: admin.id,
                name: admin.name,
                username: admin.username,
                role: admin.role,
                permissions: admin.permissions,
                isSuperAdmin: admin.isSuperAdmin,
            },
        });
    } catch (error) {
        log.error("Failed to load session", { error });
        return json(
            { message: "Unable to load the current session." },
            { status: 500 },
        );
    }
}
