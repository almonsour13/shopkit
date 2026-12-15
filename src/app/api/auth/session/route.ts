import { io } from "next/cache";
import { getCurrentAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";

export async function GET() {
    await io();

    try {
        const user = await getCurrentAdmin();
        return json({ user });
    } catch (error) {
        console.error("GET /api/auth/session:", error);
        return json(
            { message: "Unable to load the current session." },
            { status: 500 },
        );
    }
}
