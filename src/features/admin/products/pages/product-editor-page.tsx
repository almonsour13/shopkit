"use client";

import type { AdminProduct } from "@/features/admin/products/types";
import { ProductForm } from "@/features/admin/products/components/product-form";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { api, errorMessage } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";

export default function ProductEditorPage({ productId }: { productId?: string }) {
    const query = useQuery({
        queryKey: ["admin", "products", "detail", productId],
        queryFn: async () =>
            (await api.get<AdminProduct>(`/api/admin/products/${productId}`)).data,
        enabled: Boolean(productId),
    });

    if (productId && query.isPending) {
        return <p className="text-sm text-muted-foreground">Loading product...</p>;
    }
    if (productId && query.isError) {
        return <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>;
    }

    const product = query.data;
    return (
        <div className="space-y-6">
            <AdminPageHeader
                title={product ? "Edit product" : "Add product"}
                description={product ? `Update ${product.name}.` : "Add an item to the store catalog."}
            />
            <ProductForm product={product} />
        </div>
    );
}
