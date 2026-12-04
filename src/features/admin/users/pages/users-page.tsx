"use client";

import type { AdminAccount } from "@/features/admin/users/types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { api, errorMessage } from "@/shared/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function AdminUsersPage() {
    const queryClient = useQueryClient();
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const query = useQuery({
        queryKey: ["admin", "users"],
        queryFn: async () =>
            (await api.get<{ items: AdminAccount[]; currentUserId: string }>("/api/admin/users")).data,
    });
    const create = useMutation({
        mutationFn: () => api.post("/api/admin/users", { name, username, password }),
        onSuccess: async () => {
            setName("");
            setUsername("");
            setPassword("");
            await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
            await queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
            toast.success("Admin account created");
        },
        onError: (reason) => setError(errorMessage(reason)),
    });
    const remove = useMutation({
        mutationFn: (id: string) => api.delete(`/api/admin/users/${id}`),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
            await queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
            toast.success("Admin account removed");
        },
        onError: (reason) => toast.error(errorMessage(reason)),
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        create.mutate();
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Admin users"
                description="Create and maintain accounts that can access the admin area."
            />
            <Card className="p-5">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
                    <Field label="Name" id="admin-name">
                        <Input id="admin-name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
                    </Field>
                    <Field label="Username" id="admin-username">
                        <Input id="admin-username" required minLength={3} maxLength={64} autoComplete="off" value={username} onChange={(event) => setUsername(event.target.value)} />
                    </Field>
                    <Field label="Temporary password" id="admin-password">
                        <Input id="admin-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
                    </Field>
                    <div className="sm:col-span-3">
                        <Button type="submit" disabled={create.isPending}>
                            {create.isPending ? "Creating..." : "Create admin account"}
                        </Button>
                    </div>
                    {error && <p role="alert" className="text-sm text-destructive sm:col-span-3">{error}</p>}
                </form>
            </Card>
            {query.isError ? (
                <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>
            ) : query.isPending ? (
                <p className="text-sm text-muted-foreground">Loading admin accounts...</p>
            ) : query.data.items.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">No admin accounts found.</Card>
            ) : (
                <Card className="overflow-x-auto p-0">
                    <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Name</th>
                                <th className="px-4 py-3 font-medium">Username</th>
                                <th className="px-4 py-3 font-medium">Added</th>
                                <th className="px-4 py-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {query.data.items.map((account) => (
                                <AdminAccountRow
                                    key={account.id}
                                    account={account}
                                    isCurrent={account.id === query.data.currentUserId}
                                    onDelete={() => remove.mutate(account.id)}
                                    deleting={remove.isPending}
                                />
                            ))}
                        </tbody>
                    </table>
                </Card>
            )}
        </div>
    );
}

function AdminAccountRow({
    account,
    isCurrent,
    onDelete,
    deleting,
}: {
    account: AdminAccount;
    isCurrent: boolean;
    onDelete: () => void;
    deleting: boolean;
}) {
    const [newPassword, setNewPassword] = useState("");
    const resetPassword = useMutation({
        mutationFn: () => api.patch(`/api/admin/users/${account.id}`, { password: newPassword }),
        onSuccess: () => {
            setNewPassword("");
            toast.success(`Password updated for ${account.username}`);
        },
        onError: (error) => toast.error(errorMessage(error)),
    });

    return (
        <tr>
            <td className="px-4 py-3 font-medium">{account.name}{isCurrent && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}</td>
            <td className="px-4 py-3">{account.username}</td>
            <td className="px-4 py-3">{new Date(account.createdAt).toLocaleDateString()}</td>
            <td className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        type="password"
                        aria-label={`New password for ${account.username}`}
                        placeholder="New password"
                        autoComplete="new-password"
                        minLength={8}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        className="w-36"
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={resetPassword.isPending || newPassword.length < 8}
                        onClick={() => resetPassword.mutate()}
                    >
                        Reset
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={isCurrent || deleting}
                        onClick={() => {
                            if (window.confirm(`Remove admin account ${account.username}?`)) onDelete();
                        }}
                    >
                        Remove
                    </Button>
                </div>
            </td>
        </tr>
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
