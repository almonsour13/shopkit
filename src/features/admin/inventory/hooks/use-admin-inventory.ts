"use client";

import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { inventoryKeys } from "@/features/admin/inventory/query-keys";
import {
    INVENTORY_FILTERS,
    type InventoryFilter,
    type InventoryItem,
} from "@/features/admin/inventory/types";

type InventoryResponse = {
    data: InventoryItem[];
    meta: { page: number; pageSize: number; total: number; totalPages: number };
    summary: { total: number; attention: number; out: number; low: number };
};

const URL_DEFAULTS = { page: 1, q: "", filter: "all" };
const URL_KEYS = ["q", "filter", "page"];

const isFilter = (v: string | null): v is InventoryFilter =>
    v !== null && (INVENTORY_FILTERS as readonly string[]).includes(v);

export function useAdminInventory(pageSize = 20) {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    // unknown ?filter= values fall back to "all" instead of hitting the API
    const rawFilter = searchParams.get("filter");
    const filter: InventoryFilter = isFilter(rawFilter) ? rawFilter : "all";

    const [search, setSearch] = useState(searchParams.get("q") ?? "");
    const debouncedSearch = useDebounce(search.trim());

    useEffect(() => {
        if (debouncedSearch !== (searchParams.get("q") ?? "")) {
            updateParams({ q: debouncedSearch, page: 1 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    const setPage = useCallback(
        (p: number) => updateParams({ page: p }),
        [updateParams],
    );

    const setFilter = useCallback(
        (next: InventoryFilter) => updateParams({ filter: next, page: 1 }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const query = useQuery({
        queryKey: inventoryKeys.list({
            filter,
            search: debouncedSearch,
            page,
            pageSize,
        }),
        queryFn: async ({ signal }) =>
            (
                await api.get<InventoryResponse>("/api/admin/inventory", {
                    params: {
                        filter,
                        search: debouncedSearch || undefined,
                        page,
                        pageSize,
                    },
                    signal,
                })
            ).data,
        placeholderData: keepPreviousData,
    });

    return {
        ...query,
        items: query.data?.data ?? [],
        meta: query.data?.meta,
        summary: query.data?.summary,
        filter,
        setFilter,
        search,
        setSearch,
        page,
        setPage,
        reset,
        hasFilters: Boolean(debouncedSearch || filter !== "all"),
    };
}
