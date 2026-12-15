"use client";

import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import type { StockMovementType } from "@/shared/types/stock-movement";
import { STOCK_MOVEMENT_TYPES } from "@/features/admin/inventory/constants";
import { inventoryKeys } from "@/features/admin/inventory/query-keys";

export type { StockMovementType };
export type MovementTypeFilter = StockMovementType | "ALL";

export type StockMovementItem = {
    id: string;
    type: StockMovementType;
    delta: number;
    stockAfter: number;
    note: string | null;
    createdAt: string;
    product: { name: string; sku: string; slug: string | null };
    createdBy: { name: string } | null;
};

type MovementsResponse = {
    data: StockMovementItem[];
    meta: { page: number; pageSize: number; total: number; totalPages: number };
    summary: { total: number } & Record<StockMovementType, number>;
};

const URL_DEFAULTS = { page: 1, q: "", type: "ALL" };
const URL_KEYS = ["q", "type", "page"];

const isType = (v: string | null): v is StockMovementType =>
    v !== null && (STOCK_MOVEMENT_TYPES as readonly string[]).includes(v);

export function useAdminStockMovements(pageSize = 20) {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    // unknown ?type= values fall back to "ALL" instead of hitting the API
    const rawType = searchParams.get("type");
    const type: MovementTypeFilter = isType(rawType) ? rawType : "ALL";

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

    const setType = useCallback(
        (next: MovementTypeFilter) => updateParams({ type: next, page: 1 }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const query = useQuery({
        queryKey: inventoryKeys.movements({
            type,
            search: debouncedSearch,
            page,
            pageSize,
        }),
        queryFn: async ({ signal }) =>
            (
                await api.get<MovementsResponse>("/api/admin/stock-movements", {
                    params: {
                        type: type === "ALL" ? undefined : type,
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
        items: query.data?.data ?? [],
        meta: query.data?.meta,
        summary: query.data?.summary,
        type,
        setType,
        search,
        setSearch,
        page,
        setPage,
        reset,
        hasFilters: Boolean(debouncedSearch || type !== "ALL"),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
