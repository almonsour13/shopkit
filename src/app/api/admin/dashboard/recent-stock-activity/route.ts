import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/dashboard/recent-stock-activity" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    try {
        const movements = await prisma.stockMovement.findMany({
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 5,
            select: {
                id: true,
                type: true,
                delta: true,
                stockAfter: true,
                createdAt: true,
                variant: {
                    select: {
                        id: true,
                        label: true,
                        product: { select: { name: true, slug: true } },
                    },
                },
                createdBy: { select: { name: true } },
            },
        });

        return json(
            movements.map(({ variant, ...movement }) => ({
                ...movement,
                product: variant.product,
                variant: { id: variant.id, label: variant.label },
            })),
        );
    } catch (e) {
        log.error("Failed to load recent stock activity", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
