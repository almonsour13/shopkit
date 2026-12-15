"use client";

import { salesKeys } from "@/features/admin/sales/query-keys";
import type { AdminSale } from "@/features/admin/sales/types";
import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import type { Paginated } from "@/shared/types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 20;
const URL_DEFAULTS = { page: 1, q: "" };
const URL_KEYS = ["q", "page"];

export function useAdminSales({ limit = PAGE_SIZE } = {}) {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const [search, setSearch] = useState(searchParams.get("q") ?? "");
    const debouncedSearch = useDebounce(search.trim());

    useEffect(() => {
        if (debouncedSearch !== (searchParams.get("q") ?? "")) {
            updateParams({ q: debouncedSearch, page: 1 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    const setPage = useCallback(
        (nextPage: number) => updateParams({ page: nextPage }),
        [updateParams],
    );
    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams]);

    const query = useQuery({
        queryKey: salesKeys.list({ search: debouncedSearch, page, limit }),
        queryFn: async ({ signal }) =>
            (
                await api.get<Paginated<AdminSale>>("/api/admin/sales", {
                    params: {
                        search: debouncedSearch || undefined,
                        page,
                        limit,
                    },
                    signal,
                })
            ).data,
        placeholderData: keepPreviousData,
    });

    return {
        data: query.data?.items,
        meta: query.data?.meta,
        search,
        setSearch,
        page,
        setPage,
        reset,
        hasFilters: Boolean(debouncedSearch),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
