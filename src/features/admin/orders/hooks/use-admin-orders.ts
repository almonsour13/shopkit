"use client";

import {
    ORDER_STATUSES,
    type OrderStatus,
} from "@/features/admin/orders/constants";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import type { Paginated } from "@/shared/types";
import type { OrderSource } from "@/shared/types/order";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 20;

export type OrderStatusFilter = OrderStatus | "ALL";

export type AdminOrder = {
    id: string;
    number: number;
    status: OrderStatus;
    source: OrderSource;
    total: number;
    itemCount: number;
    createdAt: string;
    reviewedAt: string | null;
    reviewedBy: { name: string } | null;
    returnedAt: string | null;
};

const URL_DEFAULTS = { page: 1, status: "ALL", q: "" };
const URL_KEYS = ["q", "status", "page", "date"];

const isOrderStatus = (v: string | null): v is OrderStatus =>
    v !== null && (ORDER_STATUSES as readonly string[]).includes(v);

export function useAdminOrders({ limit = PAGE_SIZE } = {}) {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const rawDate = searchParams.get("date");
    const date =
        rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : undefined;

    // an unknown ?status= falls back to "ALL" instead of hitting the API
    const rawStatus = searchParams.get("status");
    const status: OrderStatusFilter = isOrderStatus(rawStatus)
        ? rawStatus
        : "ALL";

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

    const setStatus = useCallback(
        (nextStatus: OrderStatusFilter) =>
            updateParams({ status: nextStatus, page: 1 }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const query = useQuery({
        queryKey: orderKeys.list({
            search: debouncedSearch,
            status,
            date,
            page,
            limit,
        }),
        queryFn: async ({ signal }) =>
            (
                await api.get<Paginated<AdminOrder>>("/api/admin/orders", {
                    params: {
                        search: debouncedSearch || undefined,
                        status: status === "ALL" ? undefined : status,
                        date,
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
        searchValue: debouncedSearch,
        setSearch,
        status,
        setStatus,
        page,
        setPage,
        reset,
        date,
        hasFilters: Boolean(debouncedSearch || status !== "ALL" || date),
        isPending: query.isPending,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}
