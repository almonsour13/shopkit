import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { productKeys } from "@/features/admin/product/query-keys";
import { categoryKeys } from "@/shared/lib/query-keys/category-keys";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CategoryFormValues } from "@/features/admin/category/schema";

type UpdateCategoryInput = { id: string; data: CategoryFormValues };

export function useUpdateCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }: UpdateCategoryInput) =>
            (await api.patch<AdminCategory>(`/api/admin/categories/${id}`, data))
                .data,
        onSuccess: async () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
    });
}
