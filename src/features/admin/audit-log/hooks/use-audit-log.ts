"use client";

import {
    AUDIT_ACTIONS,
    AUDIT_CATEGORIES,
    AUDIT_DATE_RANGES,
    getAuditRangeStart,
    type AuditAction,
    type AuditCategory,
    type AuditDateRange,
} from "@/features/admin/audit-log/constants";
import { auditLogKeys } from "@/features/admin/audit-log/query-keys";
import type { AuditLogResponse } from "@/features/admin/audit-log/types";
import { useDebounce } from "@/shared/hooks/use-debounce";
import { useUpdateSearchParams } from "@/shared/hooks/use-update-search-params";
import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 20;
const URL_DEFAULTS = {
    q: "",
    category: "all",
    action: "all",
    range: "all",
    page: 1,
};
const URL_KEYS = ["q", "category", "action", "range", "page"];

const isCategory = (value: string | null): value is AuditCategory =>
    value !== null && AUDIT_CATEGORIES.some((item) => item.value === value);

const isDateRange = (value: string | null): value is AuditDateRange =>
    value !== null && AUDIT_DATE_RANGES.some((item) => item.value === value);

const isActionFor = (
    value: string | null,
    category: AuditCategory | "all",
): value is AuditAction =>
    value !== null &&
    value in AUDIT_ACTIONS &&
    (category === "all" ||
        AUDIT_ACTIONS[value as AuditAction].category === category);

export function useAuditLog() {
    const { searchParams, updateParams, clearParams } = useUpdateSearchParams({
        defaults: URL_DEFAULTS,
    });

    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const rawCategory = searchParams.get("category");
    const category: AuditCategory | "all" = isCategory(rawCategory)
        ? rawCategory
        : "all";

    const rawAction = searchParams.get("action");
    const action: AuditAction | "all" = isActionFor(rawAction, category)
        ? rawAction
        : "all";

    const rawRange = searchParams.get("range");
    const range: AuditDateRange = isDateRange(rawRange) ? rawRange : "all";

    const [search, setSearch] = useState(searchParams.get("q") ?? "");
    const debouncedSearch = useDebounce(search.trim());

    useEffect(() => {
        if (debouncedSearch !== (searchParams.get("q") ?? "")) {
            updateParams({ q: debouncedSearch, page: 1 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    const setCategory = useCallback(
        (next: AuditCategory | "all") =>
            updateParams({ category: next, action: "all", page: 1 }),
        [updateParams],
    );

    const setAction = useCallback(
        (next: AuditAction | "all") => updateParams({ action: next, page: 1 }),
        [updateParams],
    );

    const setRange = useCallback(
        (next: AuditDateRange) => updateParams({ range: next, page: 1 }),
        [updateParams],
    );

    const setPage = useCallback(
        (next: number) => updateParams({ page: next }),
        [updateParams],
    );

    const reset = useCallback(() => {
        setSearch("");
        clearParams(URL_KEYS);
    }, [clearParams, setSearch]);

    const query = useQuery({
        queryKey: auditLogKeys.list({
            category,
            action,
            range,
            search: debouncedSearch,
            page,
            pageSize: PAGE_SIZE,
        }),
        queryFn: async ({ signal }) =>
            (
                await api.get<AuditLogResponse>("/api/admin/audit-log", {
                    params: {
                        category: category === "all" ? undefined : category,
                        action: action === "all" ? undefined : action,
                        search: debouncedSearch || undefined,
                        from: getAuditRangeStart(range) ?? undefined,
                        page,
                        pageSize: PAGE_SIZE,
                    },
                    signal,
                })
            ).data,
        placeholderData: keepPreviousData,
        staleTime: 15_000,
    });

    return {
        ...query,
        items: query.data?.data ?? [],
        meta: query.data?.meta,
        category,
        action,
        range,
        search,
        setSearch,
        setCategory,
        setAction,
        setRange,
        page,
        setPage,
        reset,
        hasFilters: Boolean(
            debouncedSearch ||
                category !== "all" ||
                action !== "all" ||
                range !== "all",
        ),
    };
}
