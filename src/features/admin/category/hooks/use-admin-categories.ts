import { adminCategoryKeys } from "@/features/admin/category/query-keys";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export type AdminCategory = {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    productCount: number;
};

type AdminCategoriesResponse = {
    items: AdminCategory[];
    uncategorizedCount: number;
};

// One request feeds both hooks below, so they always agree.
const useAdminCategoriesQuery = <T>(select: (data: AdminCategoriesResponse) => T) =>
    useQuery({
        // nested under ["categories"], so invalidating ["categories"] refreshes both lists
        queryKey: adminCategoryKeys.all(),
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminCategoriesResponse>(
                    "/api/admin/categories",
                    { signal },
                )
            ).data,
        select,
        staleTime: 30_000,
    });

export const useAdminCategories = () =>
    useAdminCategoriesQuery((data) => data.items);

/** Products that have no category, so they are easy to find and fix. */
export const useUncategorizedProductCount = () =>
    useAdminCategoriesQuery((data) => data.uncategorizedCount ?? 0);
