import { api } from "@/shared/lib/api";
import { productKeys } from "@/features/catalog/query-keys";
import type { Product } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";

export type BestSeller = Product & { unitsSold: number };

export const useBestSellers = (limit = 5) =>
    useQuery({
        queryKey: productKeys.bestSellers(limit),
        queryFn: async ({ signal }) =>
            (
                await api.get<{ items: BestSeller[] }>(
                    "/api/products/best-sellers",
                    { params: { limit }, signal },
                )
            ).data.items,
        staleTime: 5 * 60_000,
    });
