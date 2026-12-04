"use client";

import type { AdminProduct } from "@/features/admin/products/types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { api, errorMessage } from "@/shared/lib/api";
import { formatPrice } from "@/shared/lib/format";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

interface ProductsResponse {
    items: AdminProduct[];
    meta: { total: number };
}

export default function AdminProductsPage() {
    const [search, setSearch] = useState("");
    const queryClient = useQueryClient();
    const query = useQuery({
        queryKey: ["admin", "products", search],
        queryFn: async () =>
            (await api.get<ProductsResponse>("/api/admin/products", { params: { search } })).data,
    });
    const archive = useMutation({
        mutationFn: (id: string) => api.delete(`/api/admin/products/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "products"] }),
        onError: (error) => toast.error(errorMessage(error)),
    });

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Products"
                description={`${query.data?.meta.total ?? 0} products in your catalog`}
                action={
                    <Link href="/admin/products/new" className={buttonVariants()}>
                        Add product
                    </Link>
                }
            />
            <div className="max-w-sm">
                <label htmlFor="product-search" className="sr-only">Search products</label>
                <input
                    id="product-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name or SKU"
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
            </div>
            {query.isError ? (
                <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>
            ) : query.isPending ? (
                <p className="text-sm text-muted-foreground">Loading products...</p>
            ) : query.data.items.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">No products match this search.</Card>
            ) : (
                <Card className="overflow-x-auto p-0">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Product</th>
                                <th className="px-4 py-3 font-medium">SKU</th>
                                <th className="px-4 py-3 font-medium">Category</th>
                                <th className="px-4 py-3 font-medium">Price</th>
                                <th className="px-4 py-3 font-medium">Stock</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {query.data.items.map((product) => (
                                <tr key={product.id}>
                                    <td className="px-4 py-3 font-medium">{product.name}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{product.sku}</td>
                                    <td className="px-4 py-3">{product.category?.name ?? "—"}</td>
                                    <td className="px-4 py-3">{formatPrice(product.price)}</td>
                                    <td className="px-4 py-3">{product.stocks}</td>
                                    <td className="px-4 py-3">{product.status}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <Link
                                                href={`/admin/products/${product.id}`}
                                                className={buttonVariants({ variant: "outline", size: "sm" })}
                                            >
                                                Edit
                                            </Link>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={archive.isPending}
                                                onClick={() => {
                                                    if (window.confirm(`Archive ${product.name}?`)) archive.mutate(product.id);
                                                }}
                                            >
                                                Archive
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>
            )}
        </div>
    );
}
