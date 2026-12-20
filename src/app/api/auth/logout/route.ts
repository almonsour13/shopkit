import { clearAuthSessionCookie } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";

export async function POST() {
    const log = logger.child({ route: "POST /api/auth/logout" });
    log.info("Admin signed out");
    return clearAuthSessionCookie(json({ success: true }));
}
