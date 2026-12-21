import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { countedOrderWhere } from "@/server/order-filters";
import { recordOwnerWhere } from "@/server/infrastructure/record-scope";
import { z } from "zod";

const querySchema = z.object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
const roundMoney = (value: number) => Math.round(value * 100) / 100;

export async function GET(request: Request) {
    const log = logger.child({ route: "GET /api/admin/reports" });
    const access = await requirePermission("reports.view");
    if (!access.ok) return access.response;

    const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!parsed.success) return json({ message: "Provide valid from and to dates." }, 400);

    const { from, to } = parsed.data;
    const since = new Date(`${from}T00:00:00.000Z`);
    const until = new Date(`${to}T00:00:00.000Z`);
    if (Number.isNaN(since.getTime()) || Number.isNaN(until.getTime()) || since.toISOString().slice(0, 10) !== from || until.toISOString().slice(0, 10) !== to || since > until) {
        return json({ message: "The start date must be on or before the end date." }, 400);
    }
    const inclusiveDays = Math.floor((until.getTime() - since.getTime()) / 86_400_000) + 1;
    if (inclusiveDays > 366) {
        return json({ message: "Reports can cover up to 366 days at a time." }, 400);
    }
    until.setUTCDate(until.getUTCDate() + 1);

    try {
        const orderWhere = { ...countedOrderWhere(), ...recordOwnerWhere(access.admin), createdAt: { gte: since, lt: until } };
        const [orders, items, movements, products] = await Promise.all([
            prisma.order.findMany({
                where: orderWhere,
                select: { source: true, total: true, createdAt: true },
                orderBy: { createdAt: "asc" },
            }),
            prisma.orderItem.findMany({
                where: { order: orderWhere },
                select: {
                    productId: true, productName: true, productSku: true,
                    quantity: true, lineTotal: true, unitCost: true,
                    order: { select: { createdAt: true } },
                },
            }),
            prisma.stockMovement.groupBy({
                by: ["type"],
                where: { createdAt: { gte: since, lt: until } },
                _count: { _all: true },
                _sum: { delta: true },
            }),
            prisma.productVariant.findMany({
                where: {
                    deletedAt: null,
                    isActive: true,
                    product: { deletedAt: null },
                },
                select: { stocks: true, costPrice: true },
            }),
        ]);

        const dailyMap = new Map<string, { revenue: number; cost: number; orders: number }>();
        const sourceMap = new Map<string, { revenue: number; orders: number }>();
        for (const order of orders) {
            const day = order.createdAt.toISOString().slice(0, 10);
            const daily = dailyMap.get(day) ?? { revenue: 0, cost: 0, orders: 0 };
            daily.revenue += Number(order.total);
            daily.orders += 1;
            dailyMap.set(day, daily);
            const source = sourceMap.get(order.source) ?? { revenue: 0, orders: 0 };
            source.revenue += Number(order.total);
            source.orders += 1;
            sourceMap.set(order.source, source);
        }

        const productMap = new Map<string, {
            name: string; sku: string; unitsSold: number; revenue: number; cost: number;
        }>();
        let revenue = 0;
        let cost = 0;
        for (const item of items) {
            const lineRevenue = Number(item.lineTotal);
            const lineCost = Number(item.unitCost) * item.quantity;
            revenue += lineRevenue;
            cost += lineCost;
            const itemDay = item.order.createdAt.toISOString().slice(0, 10);
            const itemDaily = dailyMap.get(itemDay);
            if (itemDaily) itemDaily.cost += lineCost;
            const key = item.productId ?? `removed:${item.productSku}`;
            const product = productMap.get(key) ?? {
                name: item.productName, sku: item.productSku, unitsSold: 0, revenue: 0, cost: 0,
            };
            product.unitsSold += item.quantity;
            product.revenue += lineRevenue;
            product.cost += lineCost;
            productMap.set(key, product);
        }

        const dayCount = Math.floor((until.getTime() - since.getTime()) / 86_400_000);
        const daily = Array.from({ length: dayCount }, (_, index) => {
            const date = new Date(since);
            date.setUTCDate(date.getUTCDate() + index);
            const key = date.toISOString().slice(0, 10);
            return { date: key, ...(dailyMap.get(key) ?? { revenue: 0, cost: 0, orders: 0 }) };
        });
        const inventoryValue = products.reduce((sum, variant) => sum + variant.stocks * Number(variant.costPrice), 0);
        const topProducts = [...productMap.values()]
            .map((product) => ({
                ...product,
                revenue: roundMoney(product.revenue),
                cost: roundMoney(product.cost),
                profit: roundMoney(product.revenue - product.cost),
            }))
            .sort((a, b) => b.revenue - a.revenue);

        return json({
            range: { from, to },
            summary: {
                revenue: roundMoney(revenue),
                cost: roundMoney(cost),
                profit: roundMoney(revenue - cost),
                orders: orders.length,
                unitsSold: items.reduce((sum, item) => sum + item.quantity, 0),
                averageOrderValue: orders.length ? roundMoney(revenue / orders.length) : 0,
                inventoryValue: roundMoney(inventoryValue),
            },
            daily: daily.map(({ cost: dayCost, ...point }) => ({
                ...point,
                revenue: roundMoney(point.revenue),
                profit: roundMoney(point.revenue - dayCost),
            })),
            sources: [...sourceMap.entries()].map(([source, value]) => ({
                source, orders: value.orders, revenue: roundMoney(value.revenue),
            })),
            topProducts,
            stockMovements: movements.map((movement) => ({
                type: movement.type, count: movement._count._all, units: movement._sum.delta ?? 0,
            })),
        });
    } catch (error) {
        log.error("Failed to generate report", { error, from, to });
        return json({ message: "Failed to generate reports" }, 500);
    }
}
