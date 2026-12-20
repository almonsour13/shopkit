"use client";

import {
    DEFAULT_PRODUCT_SORT,
    parseProductSort,
    type ProductSort,
} from "@/features/catalog/constants";
import { productKeys } from "@/features/catalog/query-keys";
import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import type { Paginated, Product } from "@/shared/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 15;

// module-level so the object identity is stable across renders
const URL_DEFAULTS = {
    page: 1,
    q: "",
    category: "",
    sort: DEFAULT_PRODUCT_SORT,
    stock: "",
};
// Sorting is a preference, not a filter, so "clear filters" leaves it alone.
const URL_KEYS = ["q", "category", "page", "stock"];

export const useProducts = ({
    limit = PAGE_SIZE,
    inStock = false,
}: { limit?: number; inStock?: boolean } = {}) => {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    // URL is the source of truth for category and page
    const category = searchParams.get("category") ?? "";
    const page = Math.max(1, Math.floor(Number(searchParams.get("page"))) || 1);

    const sort = parseProductSort(searchParams.get("sort"));
    const inStockOnly = searchParams.get("stock") === "in";

    // Local state only for the input, so typing stays responsive
    const [search, setSearch] = useState(searchParams.get("q") ?? "");
    const debouncedSearch = useDebounce(search.trim());

    // Push the debounced search to the URL and go back to page 1
    useEffect(() => {
        if (debouncedSearch !== (searchParams.get("q") ?? "")) {
            updateParams({ q: debouncedSearch, page: 1 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    const setPage = useCallback(
        (p: number) => updateParams({ page: p }),
        [updateParams],
    );

    const setSort = useCallback(
        (next: ProductSort) => updateParams({ sort: next, page: 1 }),
        [updateParams],
    );

    const setInStockOnly = useCallback(
        (next: boolean) => updateParams({ stock: next ? "in" : "", page: 1 }),
        [updateParams],
    );

    const setCategory = useCallback(
        (next: string) => updateParams({ category: next, page: 1 }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const stockOnly = inStock || inStockOnly;
    const filters = {
        q: debouncedSearch,
        category,
        page,
        limit,
        inStock: stockOnly,
        sort,
    };

    const query = useQuery({
        queryKey: productKeys.list(filters),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<Product>>(
                "/api/products",
                {
                    params: {
                        search: debouncedSearch || undefined,
                        category: category || undefined,
                        page,
                        limit,
                        sort,
                        ...(stockOnly ? { inStock: true } : {}),
                    },
                    signal,
                },
            );
            return data;
        },
        placeholderData: keepPreviousData,
    });

    // A shared or old link can point past the last page (for example after
    // products were removed). Land on the last page instead of an empty list.
    const totalPages = query.data?.meta.totalPages;
    useEffect(() => {
        if (!query.isPlaceholderData && totalPages && page > totalPages) {
            updateParams({ page: totalPages });
        }
    }, [query.isPlaceholderData, totalPages, page, updateParams]);

    return {
        data: query.data?.items,
        meta: query.data?.meta,
        search,
        searchValue: debouncedSearch, // the applied search, for "12 products for ..." text
        setSearch,
        page,
        setPage,
        category,
        setCategory,
        reset,
        sort,
        setSort,
        inStockOnly,
        setInStockOnly,
        hasFilters: Boolean(debouncedSearch || category || inStockOnly),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
};
