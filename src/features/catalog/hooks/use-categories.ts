import { api } from "@/shared/lib/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface Category {
    id: string;
    name: string;
    slug: string;
}

export const categoryKeys = {
    all: ["categories"] as const,
};

export const useCategories = () => {
    const query = useQuery({
        queryKey: categoryKeys.all,
        queryFn: async ({ signal }) => {
            const { data } = await api.get<{ items: Category[] }>(
                "/api/categories",
                { signal },
            );
            return data.items;
        },
        placeholderData: keepPreviousData,
    });

    return {
        data: query.data,
        isPending: query.isPending,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
};
