import { productKeys } from "@/features/admin/product/query-keys";
import { categoryKeys } from "@/shared/lib/query-keys/category-keys";
import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) =>
            (await api.delete<{ ok: true }>(`/api/admin/categories/${id}`))
                .data,
        onSuccess: async () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
                queryClient.invalidateQueries({ queryKey: productKeys.all }),
            ]),
    });
}
