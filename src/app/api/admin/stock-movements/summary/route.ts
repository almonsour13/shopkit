import { STOCK_MOVEMENT_TYPES } from "@/features/admin/inventory/constants";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/stock-movements/summary" });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    try {
        const groups = await prisma.stockMovement.groupBy({
            by: ["type"],
            _count: { _all: true },
        });

        const counts = Object.fromEntries(
            STOCK_MOVEMENT_TYPES.map((t) => [
                t,
                groups.find((g) => g.type === t)?._count._all ?? 0,
            ]),
        ) as Record<(typeof STOCK_MOVEMENT_TYPES)[number], number>;

        return json(
            {
                data: {
                    total: Object.values(counts).reduce((a, b) => a + b, 0),
                    ...counts,
                },
            },
            { headers: NO_STORE },
        );
    } catch (error) {
        log.error("Failed to load stock movement summary", { error });

        return json(
            { message: "Something went wrong" },
            { status: 500, headers: NO_STORE },
        );
    }
}
