import { getCurrentAdmin } from "@/features/auth/session";
import { io } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
    await io();

    try {
        const user = await getCurrentAdmin();
        return NextResponse.json({ user });
    } catch (error) {
        console.error("GET /api/auth/session:", error);
        return NextResponse.json(
            { message: "Unable to load the current session." },
            { status: 500 },
        );
    }
}
