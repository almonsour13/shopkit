import { getCurrentAdmin } from "@/features/admin/auth/session";
import { NextResponse } from "next/server";

export async function requireAdminAccess() {
    const user = await getCurrentAdmin();
    if (!user) {
        return {
            response: NextResponse.json(
                { error: "Admin access required." },
                { status: 401 },
            ),
        } as const;
    }
    return { user } as const;
}
