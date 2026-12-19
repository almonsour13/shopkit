"use client";

import { orderKeys } from "@/features/admin/orders/query-keys";
import { useDebounce } from "@/shared/hooks/use-debounce";
import { api } from "@/shared/lib/api";
import type { Paginated, Product } from "@/shared/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";

const PAGE_SIZE = 12;

export function useOrderProductOptions() {
    const [filters, setFilters] = useState({
        search: "",
        category: "",
        page: 1,
    });
    const debouncedSearch = useDebounce(filters.search.trim());

    const setSearch = useCallback((search: string) => {
        setFilters((current) => ({ ...current, search, page: 1 }));
    }, []);
    const setCategory = useCallback((category: string) => {
        setFilters((current) => ({ ...current, category, page: 1 }));
    }, []);
    const setPage = useCallback((page: number) => {
        setFilters((current) => ({ ...current, page }));
    }, []);
    const lookupProduct = useCallback(async (term: string) => {
        const { data } = await api.get<Paginated<Product>>(
            "/api/admin/orders/product-options",
            { params: { search: term, limit: 10 } },
        );
        return data.items;
    }, []);

    const queryFilters = {
        search: debouncedSearch,
        category: filters.category,
        page: filters.page,
        limit: PAGE_SIZE,
    };

    const query = useQuery({
        queryKey: orderKeys.productOptions(queryFilters),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<Product>>(
                "/api/admin/orders/product-options",
                {
                    params: {
                        search: debouncedSearch || undefined,
                        category: filters.category || undefined,
                        page: filters.page,
                        limit: PAGE_SIZE,
                    },
                    signal,
                },
            );
            return data;
        },
        placeholderData: keepPreviousData,
    });

    return {
        data: query.data?.items,
        meta: query.data?.meta,
        search: filters.search,
        searchValue: debouncedSearch,
        setSearch,
        category: filters.category,
        setCategory,
        page: filters.page,
        setPage,
        lookupProduct,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        refetch: query.refetch,
    };
}
