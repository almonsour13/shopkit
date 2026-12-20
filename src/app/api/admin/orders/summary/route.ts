import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { ORDER_STATUSES } from "@/shared/types";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/orders/summary" });
    const access = await requirePermission("orders.view");
    if (!access.ok) return access.response;

    try {
        const orderCounts = await prisma.order.groupBy({
            by: ["status"],
            _count: {
                _all: true,
            },
        });

        const counts = Object.fromEntries(
            orderCounts.map(({ status, _count }) => [status, _count._all]),
        );

        const summary = Object.fromEntries(
            ORDER_STATUSES.map((status) => [status, counts[status] ?? 0]),
        );

        return json(
            {
                data: {
                    total: Object.values(summary).reduce(
                        (total, count) => total + count,
                        0,
                    ),
                    ...summary,
                },
            },
            { headers: NO_STORE },
        );
    } catch (error) {
        log.error("Failed to load orders summary", { error });

        return json(
            { message: "Something went wrong" },
            { status: 500, headers: NO_STORE },
        );
    }
}
