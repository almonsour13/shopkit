import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { findBestSellingProducts } from "@/features/catalog/server";

const DAYS = 90;
const MAX = 12;

export async function GET(req: Request) {
    const log = logger.child({ route: "GET /api/products/best-sellers" });
    const raw = Number(new URL(req.url).searchParams.get("limit"));
    const limit = Number.isInteger(raw) && raw > 0 ? Math.min(raw, MAX) : 5;
    const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);

    try {
        const items = await findBestSellingProducts(since, limit);

        return json(
            { items },
            {
                headers: {
                    "Cache-Control":
                        "public, s-maxage=300, stale-while-revalidate=600",
                },
            },
        );
    } catch (error) {
        log.error("Failed to load best sellers", { error, limit });
        return json({ message: "Failed to load best sellers" }, 500);
    }
}
