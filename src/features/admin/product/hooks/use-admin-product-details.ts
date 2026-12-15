import { api, getHttpStatus } from "@/shared/lib/api";
import { AdminProduct } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { productKeys } from "@/features/admin/product/query-keys";

export const useAdminProductDetails = () => {
    const { id } = useParams<{ id: string }>();

    const query = useQuery({
        queryKey: productKeys.detail(id),
        queryFn: async ({ signal }) => {
            const { data } = await api.get<AdminProduct>(
                `/api/admin/products/${id}`,
                {
                    signal,
                },
            );
            return data;
        },
        enabled: Boolean(id),
        staleTime: 60_000,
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
