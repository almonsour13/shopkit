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

export type SaleSourceFilter = "ALL" | "ONLINE" | "WALK_IN";

const URL_DEFAULTS = {
    page: 1,
    q: "",
    source: "ALL",
    voided: "",
    from: "",
    to: "",
};
const URL_KEYS = ["q", "page", "source", "voided", "from", "to"];

export function useAdminSales({ limit = PAGE_SIZE } = {}) {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const sourceParam = searchParams.get("source");
    const source: SaleSourceFilter =
        sourceParam === "ONLINE" || sourceParam === "WALK_IN"
            ? sourceParam
            : "ALL";

    const includeVoided = searchParams.get("voided") === "true";
    // ISO timestamps; the page that sets them works out "today" in shop time
    const from = searchParams.get("from") ?? "";
    const to = searchParams.get("to") ?? "";

    const [search, setSearch] = useState(searchParams.get("q") ?? "");
    const debouncedSearch = useDebounce(search.trim());

    useEffect(() => {
        if (debouncedSearch !== (searchParams.get("q") ?? "")) {
            updateParams({ q: debouncedSearch, page: 1 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    // Every filter change goes back to page 1.
    const setPage = useCallback(
        (nextPage: number) => updateParams({ page: nextPage }),
        [updateParams],
    );
    const setSource = useCallback(
        (next: SaleSourceFilter) => updateParams({ source: next, page: 1 }),
        [updateParams],
    );
    const setIncludeVoided = useCallback(
        (next: boolean) =>
            updateParams({ voided: next ? "true" : "", page: 1 }),
        [updateParams],
    );
    const setDateRange = useCallback(
        (range: { from: string; to: string }) =>
            updateParams({ from: range.from, to: range.to, page: 1 }),
        [updateParams],
    );
    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const query = useQuery({
        queryKey: salesKeys.list({
            search: debouncedSearch,
            page,
            limit,
            source,
            includeVoided,
            from,
            to,
        }),
        queryFn: async ({ signal }) =>
            (
                await api.get<Paginated<AdminSale>>("/api/admin/sales", {
                    params: {
                        search: debouncedSearch || undefined,
                        source: source === "ALL" ? undefined : source,
                        includeVoided: includeVoided || undefined,
                        from: from || undefined,
                        to: to || undefined,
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
        source,
        setSource,
        includeVoided,
        setIncludeVoided,
        from,
        to,
        setDateRange,
        reset,
        hasFilters: Boolean(
            debouncedSearch || source !== "ALL" || includeVoided || from || to,
        ),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
