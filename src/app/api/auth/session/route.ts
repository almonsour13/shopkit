import { getCurrentAdmin } from "@/features/auth/session";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const user = await getCurrentAdmin();
        return NextResponse.json({ user });
    } catch (error) {
        console.error("GET /api/auth/session:", error);
        return NextResponse.json(
            { error: "Unable to load the current session." },
            { status: 500 },
        );
    }
}
