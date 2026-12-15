"use client";

import { api } from "@/shared/lib/api";
import type { Paginated } from "@/shared/types";
import { Product } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { productKeys } from "@/features/catalog/query-keys";

export const useFeaturedProducts = (limit = 5) =>
    useQuery({
        queryKey: productKeys.featured(limit),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<Product>>(
                "/api/products",
                { params: { limit, featured: true }, signal },
            );
            return data.items; // API sorts newest first
        },
        staleTime: 60_000,
    });
