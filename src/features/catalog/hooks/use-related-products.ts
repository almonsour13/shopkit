"use client";

import { productKeys } from "@/features/catalog/query-keys";
import { api } from "@/shared/lib/api";
import type { Paginated, Product } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";

const RELATED_LIMIT = 5;

// New: other in-stock products from the same category, for the product page.
// Uses the same public list the catalog uses; nothing new on the server.
export const useRelatedProducts = (product: Product) => {
    const categorySlug = product.category?.slug ?? "";

    return useQuery({
        queryKey: productKeys.related(categorySlug),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<Product>>(
                "/api/products",
                {
                    // one extra, in case the current product is in the list
                    params: {
                        category: categorySlug,
                        limit: RELATED_LIMIT + 1,
                        inStock: true,
                    },
                    signal,
                },
            );
            return data.items;
        },
        select: (items) =>
            items
                .filter((item) => item.id !== product.id)
                .slice(0, RELATED_LIMIT),
        enabled: Boolean(categorySlug),
        staleTime: 60_000,
    });
};
