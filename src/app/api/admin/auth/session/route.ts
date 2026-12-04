import { getCurrentAdmin } from "@/features/admin/auth/session";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const user = await getCurrentAdmin();
        if (!user) {
            return NextResponse.json({ error: "Not signed in." }, { status: 401 });
        }
        return NextResponse.json({ user });
    } catch (error) {
        console.error("GET /api/admin/auth/session:", error);
        return NextResponse.json(
            { error: "Unable to verify the admin session." },
            { status: 500 },
        );
    }
}
