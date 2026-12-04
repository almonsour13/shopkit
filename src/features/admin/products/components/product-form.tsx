"use client";

import type { AdminProduct, AdminCategoryOption } from "@/features/admin/products/types";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { api, errorMessage } from "@/shared/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface ProductFields {
    sku: string;
    slug: string;
    name: string;
    description: string;
    price: string;
    costPrice: string;
    stocks: string;
    images: string;
    featured: boolean;
    lowStockAt: string;
    status: AdminProduct["status"];
    categoryId: string;
}

const EMPTY_FIELDS: ProductFields = {
    sku: "",
    slug: "",
    name: "",
    description: "",
    price: "",
    costPrice: "0",
    stocks: "0",
    images: "",
    featured: false,
    lowStockAt: "5",
    status: "ACTIVE",
    categoryId: "",
};

function toFields(product?: AdminProduct): ProductFields {
    if (!product) return EMPTY_FIELDS;
    return {
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        description: product.description ?? "",
        price: String(product.price),
        costPrice: String(product.costPrice),
        stocks: String(product.stocks),
        images: product.images.join("\n"),
        featured: product.featured,
        lowStockAt: String(product.lowStockAt),
        status: product.status,
        categoryId: product.categoryId ?? "",
    };
}

export function ProductForm({ product }: { product?: AdminProduct }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [fields, setFields] = useState<ProductFields>(() => toFields(product));
    const [error, setError] = useState("");
    const { data: categories } = useQuery({
        queryKey: ["admin", "categories", "options"],
        queryFn: async () =>
            (await api.get<{ items: AdminCategoryOption[] }>("/api/admin/categories")).data.items,
    });
    const save = useMutation({
        mutationFn: async () => {
            const payload = {
                ...fields,
                description: fields.description.trim() || null,
                price: Number(fields.price),
                costPrice: Number(fields.costPrice),
                stocks: Number(fields.stocks),
                images: fields.images.split("\n").map((image) => image.trim()).filter(Boolean),
                lowStockAt: Number(fields.lowStockAt),
                categoryId: fields.categoryId || null,
            };
            if (product) {
                return api.patch(`/api/admin/products/${product.id}`, payload);
            }
            return api.post("/api/admin/products", payload);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
            router.push("/admin/products");
            router.refresh();
        },
        onError: (reason) => setError(errorMessage(reason)),
    });

    function setField<K extends keyof ProductFields>(key: K, value: ProductFields[K]) {
        setFields((current) => ({ ...current, [key]: value }));
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        save.mutate();
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            {error && (
                <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                </p>
            )}
            <Card className="grid gap-5 p-5 sm:grid-cols-2">
                <Field label="Product name" id="name">
                    <Input id="name" required maxLength={160} value={fields.name} onChange={(event) => setField("name", event.target.value)} />
                </Field>
                <Field label="SKU" id="sku">
                    <Input id="sku" required maxLength={64} value={fields.sku} onChange={(event) => setField("sku", event.target.value)} />
                </Field>
                <Field label="URL slug" id="slug">
                    <Input id="slug" required maxLength={120} value={fields.slug} onChange={(event) => setField("slug", event.target.value)} />
                </Field>
                <Field label="Category" id="category">
                    <select
                        id="category"
                        value={fields.categoryId}
                        onChange={(event) => setField("categoryId", event.target.value)}
                        className="h-10 rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="">Uncategorized</option>
                        {categories?.map((category) => (
                            <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Selling price" id="price">
                    <Input id="price" type="number" step="0.01" min="0.01" required value={fields.price} onChange={(event) => setField("price", event.target.value)} />
                </Field>
                <Field label="Cost price" id="costPrice">
                    <Input id="costPrice" type="number" step="0.01" min="0" required value={fields.costPrice} onChange={(event) => setField("costPrice", event.target.value)} />
                </Field>
                <Field label="Stock quantity" id="stocks">
                    <Input id="stocks" type="number" step="1" min="0" required value={fields.stocks} onChange={(event) => setField("stocks", event.target.value)} />
                </Field>
                <Field label="Low stock threshold" id="lowStockAt">
                    <Input id="lowStockAt" type="number" step="1" min="0" required value={fields.lowStockAt} onChange={(event) => setField("lowStockAt", event.target.value)} />
                </Field>
                <Field label="Status" id="status">
                    <select
                        id="status"
                        value={fields.status}
                        onChange={(event) => setField("status", event.target.value as ProductFields["status"])}
                        className="h-10 rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="ACTIVE">Active</option>
                        <option value="DRAFT">Draft</option>
                        <option value="ARCHIVED">Archived</option>
                    </select>
                </Field>
                <label className="flex items-center gap-2 self-end text-sm">
                    <input type="checkbox" checked={fields.featured} onChange={(event) => setField("featured", event.target.checked)} />
                    Feature on storefront
                </label>
                <div className="sm:col-span-2">
                    <Field label="Description" id="description">
                        <textarea
                            id="description"
                            rows={5}
                            maxLength={5000}
                            value={fields.description}
                            onChange={(event) => setField("description", event.target.value)}
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </Field>
                </div>
                <div className="sm:col-span-2">
                    <Field label="Image URLs (one per line)" id="images">
                        <textarea
                            id="images"
                            rows={4}
                            value={fields.images}
                            onChange={(event) => setField("images", event.target.value)}
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </Field>
                </div>
            </Card>
            <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>Cancel</Button>
                <Button type="submit" disabled={save.isPending}>
                    {save.isPending ? "Saving..." : product ? "Save changes" : "Create product"}
                </Button>
            </div>
        </form>
    );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}
