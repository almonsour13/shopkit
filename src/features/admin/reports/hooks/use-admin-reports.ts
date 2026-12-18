"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/lib/api";

export type AdminReport = {
    range: { from: string; to: string };
    summary: {
        revenue: number;
        cost: number;
        profit: number;
        orders: number;
        unitsSold: number;
        averageOrderValue: number;
        inventoryValue: number;
    };
    daily: { date: string; revenue: number; profit: number; orders: number }[];
    sources: { source: "ONLINE" | "WALK_IN"; orders: number; revenue: number }[];
    topProducts: {
        name: string;
        sku: string;
        unitsSold: number;
        revenue: number;
        cost: number;
        profit: number;
    }[];
    stockMovements: { type: string; count: number; units: number }[];
};

// Every report card reads from this one query, so a date change loads once.
export function useAdminReports(from: string, to: string) {
    return useQuery({
        queryKey: ["admin", "reports", from, to],
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminReport>("/api/admin/reports", {
                    params: { from, to },
                    signal,
                })
            ).data,
        enabled: Boolean(from && to && from <= to),
        staleTime: 30_000,
    });
}
