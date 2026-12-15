import { json } from "@/server/infrastructure/http";

export async function GET() {
    return json({
        success: true,
        message: "API is working",
    });
}
