import { clearAuthSessionCookie } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";

export async function POST() {
    return clearAuthSessionCookie(json({ success: true }));
}
