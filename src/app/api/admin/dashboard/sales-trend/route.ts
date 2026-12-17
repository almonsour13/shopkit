import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { countedOrderWhere } from "@/server/order-filters"; // CHANGED: shared revenue filter

const RANGES = [7, 30, 90];

export async function GET(req: Request) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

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
                ...countedOrderWhere(), // CHANGED: approved/completed and not returned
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
        console.error("[GET /admin/dashboard/sales-trend]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
