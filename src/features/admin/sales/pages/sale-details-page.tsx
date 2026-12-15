"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import { BackButton } from "@/shared/components/back-button";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { DateText } from "@/shared/components/date-text";
import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import { ErrorState } from "@/shared/components/error-state";
import { errorMessage } from "@/shared/lib/api";
import OrderDetailsSkeleton from "@/features/admin/orders/components/details/order-details-skeleton";
import { OrderItemsCard, OrderSummaryCard } from "@/features/admin/orders";
import SaleActionDialog from "@/features/admin/sales/components/sale-action-dialog";
import SaleHero from "@/features/admin/sales/components/sale-hero";
import { useAdminSaleDetails } from "@/features/admin/sales/hooks/use-admin-sale-details";
import type { SaleAction, SaleState } from "@/features/admin/sales/types";

const SALE_STATE_LABELS: Record<SaleState, string> = {
    COMPLETED: "Completed",
    RETURNED: "Returned",
    VOIDED: "Voided",
};

export default function SaleDetailsPage() {
    const [action, setAction] = useState<SaleAction | null>(null);
    const { data: sale, isPending, isError, isNotFound, error, refetch } = useAdminSaleDetails();
    const items = sale?.items ?? [];
    const units = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <AdminPage>
            <AdminPageHeader title="Sale details" hideMenu>
                <BackButton />
                <h1>{sale ? `Sale #${sale.number}` : "Sale details"}</h1>
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <OrderDetailsSkeleton />
                ) : isNotFound ? (
                    <div className="flex flex-col items-start gap-3">
                        <p className="text-muted-foreground">Sale not found.</p>
                        <Link href="/admin/sales" className={buttonVariants({ variant: "outline" })}>Back to sales</Link>
                    </div>
                ) : isError || !sale ? (
                    <ErrorState message={error ? errorMessage(error) : "Couldn't load this sale."} onRetry={() => refetch()} className="p-0" />
                ) : (
                    <>
                        <SaleHero sale={sale} onAction={setAction} />
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                            <OrderItemsCard items={items} showStock={false} />
                            <div className="flex min-w-0 flex-1 flex-col gap-4">
                                <OrderSummaryCard products={items.length} units={units} total={sale.total} />
                                <Card>
                                    <CardHeader className="border-b"><CardTitle>Sale details</CardTitle></CardHeader>
                                    <CardContent>
                                        <dl className="divide-y text-sm">
                                            <div className="flex items-baseline justify-between gap-4 py-3">
                                                <dt className="text-muted-foreground">Customer</dt>
                                                <dd className="text-right font-medium">{sale.customerName || "Walk-in customer"}</dd>
                                            </div>
                                            {sale.customerContact && (
                                                <div className="flex items-baseline justify-between gap-4 py-3">
                                                    <dt className="text-muted-foreground">Contact</dt>
                                                    <dd className="text-right font-medium">{sale.customerContact}</dd>
                                                </div>
                                            )}
                                            <div className="flex items-baseline justify-between gap-4 py-3">
                                                <dt className="text-muted-foreground">Source</dt>
                                                <dd className="font-medium">{ORDER_SOURCE_LABELS[sale.source]}</dd>
                                            </div>
                                            <div className="flex items-baseline justify-between gap-4 py-3">
                                                <dt className="text-muted-foreground">Status</dt>
                                                <dd className="font-medium">{SALE_STATE_LABELS[sale.saleState]}</dd>
                                            </div>
                                            <div className="flex items-baseline justify-between gap-4 py-3">
                                                <dt className="text-muted-foreground">Recorded</dt>
                                                <dd className="text-right font-medium"><DateText value={sale.createdAt} /></dd>
                                            </div>
                                            {sale.note && (
                                                <div className="flex flex-col gap-1 py-3">
                                                    <dt className="text-muted-foreground">Note</dt>
                                                    <dd className="whitespace-pre-wrap font-medium">{sale.note}</dd>
                                                </div>
                                            )}
                                        </dl>
                                        {sale.saleState !== "COMPLETED" && (
                                            <div className="mt-4 border-t pt-4 text-sm">
                                                <p className="font-medium">
                                                    {sale.saleState === "VOIDED" ? "Sale voided" : "Sale returned"}
                                                </p>
                                                <p className="mt-1 text-muted-foreground">
                                                    Inventory was restored for all sale items.
                                                </p>
                                                {sale.auditEvent && (
                                                    <p className="mt-2 text-xs text-muted-foreground">
                                                        {sale.auditEvent.action === "VOID" ? "Void adjustment" : "Return"} recorded <DateText value={sale.auditEvent.createdAt} />
                                                        {sale.auditEvent.createdBy && ` by ${sale.auditEvent.createdBy}`}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        <SaleActionDialog number={sale.number} action={action} onClose={() => setAction(null)} />
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
