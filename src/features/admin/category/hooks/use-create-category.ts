import { categoryKeys } from "@/shared/lib/query-keys/category-keys";
import { productKeys } from "@/features/admin/product";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CategoryFormValues } from "@/features/admin/category/schema";

export type CreatedCategory = { id: string; name: string; slug: string };

export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CategoryFormValues) =>
            (await api.post<CreatedCategory>("/api/admin/categories", data))
                .data,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
    });
};
