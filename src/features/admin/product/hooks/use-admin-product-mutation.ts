import { api, errorMessage } from "@/shared/lib/api";
import type { AdminProduct } from "@/shared/types/product";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/admin/product/query-keys";
import {
    toAdminProductPayload,
    type ProductFormValues,
} from "@/features/admin/product/schema";

const MAX_IMAGES = 8;

type SaveInput = {
    /** present when editing */
    id?: string;
    data: ProductFormValues;
    /** newly picked files, uploaded before the product is saved */
    files?: File[];
};

async function uploadImage(file: File) {
    const body = new FormData();
    body.append("file", file);

    const { data } = await api.post<{ url: string }>(
        "/api/admin/uploads",
        body,
        { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data.url;
}

export const useAdminProductMutation = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async ({ id, data, files = [] }: SaveInput) => {
            try {
                const uploaded = await Promise.all(files.map(uploadImage));
                const payload = {
                    ...toAdminProductPayload(data),
                    // kept images first, then the new ones; the first is the cover
                    images: [...data.images, ...uploaded].slice(0, MAX_IMAGES),
                };

                const response = id
                    ? await api.patch<AdminProduct>(
                          `/api/admin/products/${id}`,
                          payload,
                      )
                    : await api.post<AdminProduct>(
                          "/api/admin/products",
                          payload,
                      );

                return response.data;
            } catch (error) {
                // the form shows error.message as-is
                throw new Error(errorMessage(error));
            }
        },
        // admin lists, the detail page and the storefront all live under this key
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: productKeys.all }),
    });

    const isSaving = (editing: boolean) =>
        mutation.isPending && Boolean(mutation.variables?.id) === editing;

    return {
        saveProduct: mutation.mutateAsync,
        isCreating: isSaving(false),
        isUpdating: isSaving(true),
        isMutating: mutation.isPending,
    };
};
