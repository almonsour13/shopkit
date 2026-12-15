"use client";

import { api, getHttpStatus } from "@/shared/lib/api";
import { Product } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { productKeys } from "@/features/catalog/query-keys";

export const useProductDetails = () => {
    // the [id] segment may hold either the product id or its slug
    const { id } = useParams<{ id: string }>();

    const query = useQuery({
        queryKey: productKeys.detail(id),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<Product>(`/api/products/${id}`, {
                signal,
            });
            return data;
        },
        enabled: Boolean(id),
        staleTime: 60_000,
        // a 404 won't fix itself, so don't retry it
        retry: (failureCount, error) =>
            getHttpStatus(error) !== 404 && failureCount < 2,
    });

    return {
        data: query.data,
        isPending: query.isPending,
        isFetching: query.isFetching,
        isError: query.isError,
        isNotFound: getHttpStatus(query.error) === 404,
        error: query.error,
        refetch: query.refetch,
    };
};
