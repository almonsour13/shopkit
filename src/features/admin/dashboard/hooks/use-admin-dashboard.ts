import { api } from "@/shared/lib/api";
import { dashboardKeys } from "@/features/admin/dashboard/query-keys";
import { useQuery } from "@tanstack/react-query";

export type OrderStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "COMPLETED"
    | "CANCELLED"
    | "VOIDED";

export type DashboardData = {
    metrics: {
        products: number;
        activeProducts: number;
        categories: number;
        orders: number;
        pendingOrders: number;
        revenue: number;
        attention: number;
        out: number;
    };
    ordersByStatus: Partial<Record<OrderStatus, number>>;
    attentionItems: {
        id: string;
        slug: string;
        name: string;
        stocks: number;
        lowStockAt: number;
    }[];
    recentOrders: {
        id: string;
        number: number;
        status: OrderStatus;
        total: number;
        createdAt: string;
    }[];
    recentMovements: {
        id: string;
        type: "RESTOCK" | "ADJUSTMENT" | "SALE" | "RETURN";
        delta: number;
        stockAfter: number;
        createdAt: string;
        product: { name: string; slug: string };
        createdBy: { name: string } | null;
    }[];
};

export const useAdminDashboard = () =>
    useQuery({
        queryKey: dashboardKeys.combined(),
        queryFn: async () =>
            (await api.get<DashboardData>("/api/admin/dashboard")).data,
        staleTime: 30_000,
    });
