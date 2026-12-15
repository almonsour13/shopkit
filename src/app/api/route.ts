import { json } from "@/shared/lib/http";

export async function GET() {
    return json({
        success: true,
        message: "API is working",
    });
}
