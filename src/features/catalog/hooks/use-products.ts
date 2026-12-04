"use client";

import { api } from "@/shared/lib/api";
import type { PublicProduct } from "@/features/catalog/types/product";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useDebounce } from "@/shared/hooks/use-debounce";

export interface PageMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface Paginated<T> {
    items: T[];
    meta: PageMeta;
}

export const useProducts = () => {
    const [status, setStatus] = useState();
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [category, setCategory] = useState("");
    const searchValue = useDebounce(search.trim());

    const query = useQuery({
        queryKey: ["storefront-products", { q: searchValue, category, page }],
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<PublicProduct>>(
                "/api/products",
                {
                    params: {
                        q: search || undefined,
                        category: category || undefined,
                        page: page > 1 ? page : undefined,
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
        status,
        setStatus,
        search,
        searchValue,
        setSearch,
        page,
        setPage,
        category,
        setCategory,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
};

const statusOf = (e: unknown): number | undefined => {
    const err = e as {
        status?: number;
        response?: { status?: number };
    } | null;
    return err?.response?.status ?? err?.status;
};

export const useProductDetails = () => {
    // the [id] segment may hold either the product id or its slug
    const { id } = useParams<{ id: string }>();

    const query = useQuery({
        queryKey: ["storefront-products", "details", id],

        queryFn: async ({ signal }) => {
            const { data } = await api.get<PublicProduct>(
                `/api/products/${id}`,
                { signal },
            );

            return data;
        },

        enabled: Boolean(id),
        staleTime: 60_000,
        // a 404 won't fix itself, so don't retry it
        retry: (failureCount, error) =>
            statusOf(error) !== 404 && failureCount < 2,
    });

    return {
        data: query.data,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        isNotFound: statusOf(query.error) === 404,
        error: query.error,
        refetch: query.refetch,
    };
};

export const useFeaturedProducts = (limit = 8) =>
    useQuery({
        queryKey: ["storefront-products", "featured", limit],
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Paginated<PublicProduct>>(
                "/api/products",
                { params: { limit }, signal },
            );
            return data.items; // API sorts newest first
        },
        staleTime: 60_000,
    });
