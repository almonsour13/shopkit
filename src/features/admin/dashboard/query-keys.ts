import { productKeys } from "@/features/admin/product";
import { orderKeys } from "@/features/admin/orders";

export const dashboardKeys = {
    combined: () => [...productKeys.all, "dashboard"] as const,
    metrics: () => [...dashboardKeys.combined(), "metrics"] as const,
    attention: () => [...dashboardKeys.combined(), "attention"] as const,
    movements: () => [...dashboardKeys.combined(), "movements"] as const,
    topProducts: () => orderKeys.dashboard.topProducts(),
    recentOrders: () => orderKeys.dashboard.recent(),
    salesTrend: (days: number) => orderKeys.dashboard.salesTrend(days),
};
