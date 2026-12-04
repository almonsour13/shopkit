import { clearAdminSessionCookie } from "@/features/admin/auth/session";
import { NextResponse } from "next/server";

export async function POST() {
    return clearAdminSessionCookie(NextResponse.json({ ok: true }));
}
