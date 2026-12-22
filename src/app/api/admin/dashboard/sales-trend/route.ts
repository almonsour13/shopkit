import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { countedOrderWhere } from "@/server/order-filters"; // shared revenue filter
import { recordOwnerWhere } from "@/server/infrastructure/record-scope";

const RANGES = [7, 30, 90];

export async function GET(req: Request) {
    const log = logger.child({ route: "GET /api/admin/dashboard/sales-trend" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    const raw = Number(new URL(req.url).searchParams.get("days"));
    const days = RANGES.includes(raw) ? raw : 30;

    // start of the day, `days - 1` days ago (UTC)
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));
    const until = new Date(since);
    until.setUTCDate(until.getUTCDate() + days);

    try {
        const orders = await prisma.order.findMany({
            where: {
                ...countedOrderWhere(), // approved/completed and not returned
                ...recordOwnerWhere(access.admin),
                createdAt: { gte: since, lt: until },
            },
            select: { createdAt: true, total: true },
        });

        const byDay = new Map<string, { revenue: number; orders: number }>();
        for (const o of orders) {
            const key = o.createdAt.toISOString().slice(0, 10);
            const row = byDay.get(key) ?? { revenue: 0, orders: 0 };
            row.revenue += Number(o.total);
            row.orders += 1;
            byDay.set(key, row);
        }

        // every day is present, even with no sales
        const points = Array.from({ length: days }, (_, i) => {
            const d = new Date(since);
            d.setUTCDate(since.getUTCDate() + i);
            const date = d.toISOString().slice(0, 10);
            return { date, ...(byDay.get(date) ?? { revenue: 0, orders: 0 }) };
        });

        const revenue = points.reduce((s, p) => s + p.revenue, 0);
        const orderCount = points.reduce((s, p) => s + p.orders, 0);

        return json({ days, revenue, orders: orderCount, points });
    } catch (e) {
        log.error("Failed to load sales trend", { error: e, days });
        return json({ message: "Something went wrong" }, 500);
    }
}
