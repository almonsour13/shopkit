"use client";

import { salesKeys } from "@/features/admin/sales/query-keys";
import type { AdminSaleDetails } from "@/features/admin/sales/types";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useParams } from "next/navigation";

const is404 = (error: unknown) =>
    isAxiosError(error) && error.response?.status === 404;

export function useAdminSaleDetails() {
    const { number } = useParams<{ number: string }>();
    const query = useQuery({
        queryKey: salesKeys.detail(number),
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminSaleDetails>(`/api/admin/sales/${number}`, {
                    signal,
                })
            ).data,
        enabled: Boolean(number),
        retry: (count, error) => !is404(error) && count < 2,
    });

    return { ...query, isNotFound: is404(query.error) };
}
