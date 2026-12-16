import { productKeys } from "@/features/admin/product";
import { orderKeys } from "@/features/admin/orders";

export const dashboardKeys = {
    combined: () => [...productKeys.all, "dashboard"] as const,
    metrics: (days = 30) => [...dashboardKeys.combined(), "metrics", days] as const,
    attention: () => [...dashboardKeys.combined(), "attention"] as const,
    movements: () => [...dashboardKeys.combined(), "movements"] as const,
    topProducts: (days = 30) => orderKeys.dashboard.topProducts(days),
    recentOrders: () => orderKeys.dashboard.recent(),
    salesTrend: (days: number) => orderKeys.dashboard.salesTrend(days),
};
