"use client";

import type { AdminCategory } from "@/features/admin/categories/types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { api, errorMessage } from "@/shared/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

interface CategoryFields {
    name: string;
    slug: string;
    imageUrl: string;
}

const EMPTY_FIELDS: CategoryFields = { name: "", slug: "", imageUrl: "" };

export default function AdminCategoriesPage() {
    const queryClient = useQueryClient();
    const [fields, setFields] = useState<CategoryFields>(EMPTY_FIELDS);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const query = useQuery({
        queryKey: ["admin", "categories"],
        queryFn: async () => (await api.get<{ items: AdminCategory[] }>("/api/admin/categories")).data.items,
    });

    const save = useMutation({
        mutationFn: () => {
            const payload = {
                ...fields,
                imageUrl: fields.imageUrl.trim() || null,
            };
            return editingId
                ? api.patch(`/api/admin/categories/${editingId}`, payload)
                : api.post("/api/admin/categories", payload);
        },
        onSuccess: async () => {
            setFields(EMPTY_FIELDS);
            setEditingId(null);
            setError("");
            await queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
            toast.success(editingId ? "Category updated" : "Category created");
        },
        onError: (reason) => setError(errorMessage(reason)),
    });
    const remove = useMutation({
        mutationFn: (id: string) => api.delete(`/api/admin/categories/${id}`),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
            toast.success("Category deleted");
        },
        onError: (reason) => toast.error(errorMessage(reason)),
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        save.mutate();
    }

    function edit(category: AdminCategory) {
        setEditingId(category.id);
        setFields({
            name: category.name,
            slug: category.slug,
            imageUrl: category.imageUrl ?? "",
        });
        setError("");
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Categories"
                description="Organize products into storefront categories."
            />
            <Card className="p-5">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <Field label="Name" id="category-name">
                        <Input
                            id="category-name"
                            required
                            maxLength={100}
                            value={fields.name}
                            onChange={(event) => setFields({ ...fields, name: event.target.value })}
                        />
                    </Field>
                    <Field label="Slug" id="category-slug">
                        <Input
                            id="category-slug"
                            required
                            maxLength={120}
                            value={fields.slug}
                            onChange={(event) => setFields({ ...fields, slug: event.target.value })}
                        />
                    </Field>
                    <Field label="Image URL (optional)" id="category-image">
                        <Input
                            id="category-image"
                            type="url"
                            value={fields.imageUrl}
                            onChange={(event) => setFields({ ...fields, imageUrl: event.target.value })}
                        />
                    </Field>
                    <div className="flex items-end gap-2">
                        <Button type="submit" disabled={save.isPending}>
                            {save.isPending ? "Saving..." : editingId ? "Save category" : "Add category"}
                        </Button>
                        {editingId && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setEditingId(null);
                                    setFields(EMPTY_FIELDS);
                                }}
                            >
                                Cancel
                            </Button>
                        )}
                    </div>
                    {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
                </form>
            </Card>
            {query.isError ? (
                <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>
            ) : query.isPending ? (
                <p className="text-sm text-muted-foreground">Loading categories...</p>
            ) : (
                <Card className="overflow-x-auto p-0">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Name</th>
                                <th className="px-4 py-3 font-medium">Slug</th>
                                <th className="px-4 py-3 font-medium">Products</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {query.data.map((category) => (
                                <tr key={category.id}>
                                    <td className="px-4 py-3 font-medium">{category.name}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{category.slug}</td>
                                    <td className="px-4 py-3">{category._count.products}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" onClick={() => edit(category)}>Edit</Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={remove.isPending}
                                                onClick={() => {
                                                    if (window.confirm(`Delete category ${category.name}? Products will become uncategorized.`)) {
                                                        remove.mutate(category.id);
                                                    }
                                                }}
                                            >
                                                Delete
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

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}
