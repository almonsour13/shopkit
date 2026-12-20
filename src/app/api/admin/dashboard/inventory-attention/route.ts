import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/dashboard/inventory-attention" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    try {
        const items = await prisma.product.findMany({
            where: {
                deletedAt: null,
                stocks: { lte: prisma.product.fields.lowStockAt },
            },
            orderBy: [{ stocks: "asc" }, { name: "asc" }],
            take: 5,
            select: {
                id: true,
                slug: true,
                name: true,
                stocks: true,
                lowStockAt: true,
            },
        });

        return json(items);
    } catch (e) {
        log.error("Failed to load inventory attention", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
