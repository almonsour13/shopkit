import { clearAuthSessionCookie } from "@/features/auth/session";
import { NextResponse } from "next/server";

export async function POST() {
    return clearAuthSessionCookie(NextResponse.json({ success: true }));
}
