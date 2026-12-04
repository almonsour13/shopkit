"use client";

import type { AdminOrder } from "@/features/admin/orders/types";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { api, errorMessage } from "@/shared/lib/api";
import { formatPrice } from "@/shared/lib/format";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AdminOrderDetailPage({ orderId }: { orderId: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const query = useQuery({
        queryKey: ["admin", "orders", orderId],
        queryFn: async () => (await api.get<AdminOrder>(`/api/admin/orders/${orderId}`)).data,
    });
    const decide = useMutation({
        mutationFn: (status: "APPROVED" | "REJECTED") =>
            api.patch(`/api/admin/orders/${orderId}`, { status }),
        onSuccess: async (_result, status) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
                queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
            ]);
            toast.success(status === "APPROVED" ? "Order approved and stock updated." : "Order rejected.");
            router.refresh();
        },
        onError: (error) => toast.error(errorMessage(error)),
    });

    if (query.isPending) return <p className="text-sm text-muted-foreground">Loading order...</p>;
    if (query.isError) return <p role="alert" className="text-sm text-destructive">{errorMessage(query.error)}</p>;
    const order = query.data;

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title={`Order ${order.reference.slice(0, 8).toUpperCase()}`}
                description={`Submitted ${new Date(order.createdAt).toLocaleString()} · ${order.status}`}
                action={
                    <Link href="/admin/orders" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                        Back to orders
                    </Link>
                }
            />
            <Card className="overflow-x-auto p-0">
                <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="border-b bg-muted/50 text-muted-foreground">
                        <tr>
                            <th className="px-4 py-3 font-medium">Product</th>
                            <th className="px-4 py-3 font-medium">SKU</th>
                            <th className="px-4 py-3 font-medium">Unit price</th>
                            <th className="px-4 py-3 font-medium">Quantity</th>
                            <th className="px-4 py-3 font-medium">Line total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {order.items.map((item) => (
                            <tr key={item.id}>
                                <td className="px-4 py-3 font-medium">{item.productName}</td>
                                <td className="px-4 py-3 text-muted-foreground">{item.productSku}</td>
                                <td className="px-4 py-3">{formatPrice(item.unitPrice)}</td>
                                <td className="px-4 py-3">{item.quantity}</td>
                                <td className="px-4 py-3">{formatPrice(item.lineTotal)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t bg-muted/30">
                        <tr>
                            <th colSpan={4} className="px-4 py-3 text-right">Order total</th>
                            <td className="px-4 py-3 font-semibold">{formatPrice(order.total)}</td>
                        </tr>
                    </tfoot>
                </table>
            </Card>
            {order.status === "PENDING" && (
                <div className="flex flex-wrap justify-end gap-3">
                    <Button
                        variant="outline"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate("REJECTED")}
                    >
                        Reject order
                    </Button>
                    <Button
                        disabled={decide.isPending}
                        onClick={() => decide.mutate("APPROVED")}
                    >
                        {decide.isPending ? "Updating..." : "Approve and deduct stock"}
                    </Button>
                </div>
            )}
        </div>
    );
}
