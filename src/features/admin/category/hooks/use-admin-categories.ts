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

export const useAdminCategories = () =>
    useQuery({
        // nested under ["categories"], so invalidating ["categories"] refreshes both lists
        queryKey: adminCategoryKeys.all(),
        queryFn: async ({ signal }) =>
            (
                await api.get<{ items: AdminCategory[] }>(
                    "/api/admin/categories",
                    { signal },
                )
            ).data.items,
        staleTime: 30_000,
    });
