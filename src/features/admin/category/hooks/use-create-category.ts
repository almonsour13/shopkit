import { api } from "@/shared/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CategoryFormValues } from "../schema";

export type CreatedCategory = { id: string; name: string; slug: string };

export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CategoryFormValues) =>
            (await api.post<CreatedCategory>("/api/admin/categories", data))
                .data,
        onSuccess: () =>
            Promise.all([
                // adjust to the key your useCategories hook uses
                queryClient.invalidateQueries({ queryKey: ["categories"] }),
                queryClient.invalidateQueries({ queryKey: ["products"] }),
            ]),
    });
};
