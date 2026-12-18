"use client";

import { inventoryKeys } from "@/features/admin/inventory/query-keys";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export type InventoryRecommendation = {
    id: string;
    name: string;
    sku: string;
    stocks: number;
    lowStockAt: number;
    unitsSold: number;
    averageDailySales: number;
    daysOfStock: number;
    recommendedRestock: number;
};

type InventoryIntelligenceResponse = {
    data: InventoryRecommendation[];
    meta: {
        lookbackDays: number;
        targetCoverageDays: number;
        generatedAt: string;
    };
};

export function useInventoryIntelligence() {
    return useQuery({
        queryKey: [...inventoryKeys.all, "inventory", "intelligence"],
        queryFn: async ({ signal }) => (
            await api.get<InventoryIntelligenceResponse>(
                "/api/admin/inventory/intelligence",
                { signal },
            )
        ).data,
        staleTime: 60_000,
        refetchInterval: 5 * 60_000,
    });
}
