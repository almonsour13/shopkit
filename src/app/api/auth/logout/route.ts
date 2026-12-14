import { clearAuthSessionCookie } from "@/features/auth/session";
import { json } from "@/shared/lib/http";

export async function POST() {
    return clearAuthSessionCookie(json({ success: true }));
}
