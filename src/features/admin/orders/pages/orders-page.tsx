"use client";

import type { AdminOrderSummary, AdminOrderStatus } from "@/features/admin/orders/types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Card } from "@/shared/components/ui/card";
import { api, errorMessage } from "@/shared/lib/api";
import { formatPrice } from "@/shared/lib/format";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

const FILTERS: Array<{ value: AdminOrderStatus | ""; label: string }> = [
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "", label: "All orders" },
];

export default function AdminOrdersPage() {
    const [status, setStatus] = useState<AdminOrderStatus | "">("PENDING");
    const query = useQuery({
        queryKey: ["admin", "orders", status],
        queryFn: async () =>
            (await api.get<{ items: AdminOrderSummary[] }>("/api/admin/orders", {
                params: status ? { status } : {},
            })).data.items,
    });

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Orders"
                description="Review customer-submitted Messenger orders and approve or reject them."
            />
            <div className="flex flex-wrap gap-2" aria-label="Filter orders">
                {FILTERS.map((filter) => (
                    <button
                        key={filter.value || "all"}
                        type="button"
                        aria-pressed={status === filter.value}
                        onClick={() => setStatus(filter.value)}
                        className={`rounded-md border px-3 py-2 text-sm ${
                            status === filter.value ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
                        }`}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>
            {query.isError ? (
                <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>
            ) : query.isPending ? (
                <p className="text-sm text-muted-foreground">Loading orders...</p>
            ) : query.data.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">No orders in this view.</Card>
            ) : (
                <Card className="overflow-x-auto p-0">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Reference</th>
                                <th className="px-4 py-3 font-medium">Submitted</th>
                                <th className="px-4 py-3 font-medium">Items</th>
                                <th className="px-4 py-3 font-medium">Total</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Review</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {query.data.map((order) => (
                                <tr key={order.id}>
                                    <td className="px-4 py-3 font-mono text-xs">{order.reference.slice(0, 8).toUpperCase()}</td>
                                    <td className="px-4 py-3">{new Date(order.createdAt).toLocaleString()}</td>
                                    <td className="px-4 py-3">{order._count.items}</td>
                                    <td className="px-4 py-3">{formatPrice(order.total)}</td>
                                    <td className="px-4 py-3">{order.status}</td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/admin/orders/${order.id}`}
                                            className="font-medium text-primary underline-offset-4 hover:underline"
                                        >
                                            Review
                                        </Link>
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
