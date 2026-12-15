"use client";

import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import { AdminProduct } from "@/shared/types";
import type { Paginated } from "@/shared/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { productKeys, type AdminProductStatus } from "@/features/admin/product/query-keys";

const PAGE_SIZE = 20;

type ProductStatusFilter = AdminProductStatus | "ALL";

// module-level so the object identity is stable across renders
const URL_DEFAULTS = { page: 1, status: "ALL" };
const URL_KEYS = ["q", "status", "category", "page"];

export const useAdminProducts = ({ limit = PAGE_SIZE } = {}) => {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    // URL is the source of truth for filters and page
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const status = (searchParams.get("status") ?? "ALL") as ProductStatusFilter;
    const category = searchParams.get("category") ?? "";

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

    const setStatus = useCallback(
        (s: ProductStatusFilter) => updateParams({ status: s, page: 1 }),
        [updateParams],
    );

    const setCategory = useCallback(
        (id: string) => updateParams({ category: id, page: 1 }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const filters = {
        q: debouncedSearch,
        status: status === "ALL" ? undefined : status,
        category,
        page,
        limit,
    };

    const query = useQuery({
        queryKey: productKeys.adminList(filters),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<AdminProduct>>(
                "/api/admin/products",
                {
                    params: {
                        search: debouncedSearch || undefined,
                        status: filters.status,
                        category: category || undefined,
                        page,
                        limit,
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
        search,
        searchValue: debouncedSearch,
        setSearch,
        status,
        setStatus,
        category,
        setCategory,
        page,
        setPage,
        reset,
        hasFilters: Boolean(debouncedSearch || status !== "ALL" || category),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
};
