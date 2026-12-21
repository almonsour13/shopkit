"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import { OrderItemsCard, OrderSummaryCard } from "@/features/admin/orders";
import OrderDetailsSkeleton from "@/features/admin/orders/components/details/order-details-skeleton";
import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import SaleActionDialog from "@/features/admin/sales/components/sale-action-dialog";
import SaleHero from "@/features/admin/sales/components/sale-hero";
import { SALE_STATE_LABELS } from "@/features/admin/sales/constants";
import { useAdminSaleDetails } from "@/features/admin/sales/hooks/use-admin-sale-details";
import type { SaleAction } from "@/features/admin/sales/types";
import { useHasPermission } from "@/features/auth";
import { BackButton } from "@/shared/components/back-button";
import { DateText } from "@/shared/components/date-text";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { MoneyText } from "@/shared/components/money-text";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useState, type ReactNode } from "react";

function DetailRow({
    label,
    children,
    className,
}: {
    label: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={cn("text-right font-medium", className)}>
                {children}
            </dd>
        </div>
    );
}

export default function SaleDetailsPage() {
    const [action, setAction] = useState<SaleAction | null>(null);
    const canManage = useHasPermission("sales.manage");
    const {
        data: sale,
        isPending,
        isError,
        isNotFound,
        error,
        refetch,
    } = useAdminSaleDetails();

    const items = sale?.items ?? [];
    const units = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <AdminPage>
            <AdminPageHeader
                title={sale ? `Sale #${sale.number}` : "Sale details"}
                hideMenu
            >
                <BackButton fallbackUrl="/admin/sales" />
                <h1>{sale ? `Sale #${sale.number}` : "Sale details"}</h1>
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <OrderDetailsSkeleton />
                ) : isNotFound ? (
                    <EmptyState
                        title="Sale not found."
                        action={
                            <Link
                                href="/admin/sales"
                                className={buttonVariants({
                                    variant: "outline",
                                })}
                            >
                                Back to sales
                            </Link>
                        }
                    />
                ) : isError || !sale ? (
                    <ErrorState
                        message={
                            error
                                ? errorMessage(error)
                                : "Couldn't load this sale."
                        }
                        onRetry={() => refetch()}
                        variant="panel"
                    />
                ) : (
                    <>
                        <SaleHero
                            sale={sale}
                            onAction={setAction}
                            canManage={canManage}
                        />
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                            <OrderItemsCard items={items} showStock={false} />
                            <div className="flex min-w-0 flex-1 flex-col gap-4">
                                <OrderSummaryCard
                                    products={items.length}
                                    units={units}
                                    total={sale.total}
                                />

                                <Card>
                                    <CardHeader className="border-b">
                                        <CardTitle>Profit</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <dl className="divide-y text-sm">
                                            <DetailRow label="Sale total">
                                                <MoneyText value={sale.total} />
                                            </DetailRow>
                                            <DetailRow label="Cost">
                                                <MoneyText value={sale.cost} />
                                            </DetailRow>
                                            <DetailRow
                                                label="Profit"
                                                className={cn(
                                                    sale.profit < 0 &&
                                                        "text-destructive",
                                                )}
                                            >
                                                <MoneyText
                                                    value={sale.profit}
                                                />
                                            </DetailRow>
                                            {sale.total > 0 && (
                                                <DetailRow label="Margin">
                                                    {(
                                                        (sale.profit /
                                                            sale.total) *
                                                        100
                                                    ).toFixed(1)}
                                                    %
                                                </DetailRow>
                                            )}
                                        </dl>
                                        {sale.saleState === "VOIDED" && (
                                            <p className="mt-3 text-xs text-muted-foreground">
                                                This sale was voided, so it no
                                                longer counts toward revenue or
                                                profit.
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="border-b">
                                        <CardTitle>Sale details</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <dl className="divide-y text-sm">
                                            <DetailRow label="Customer">
                                                {sale.customerName ||
                                                    (sale.source === "WALK_IN"
                                                        ? "Walk-in customer"
                                                        : "Online customer")}
                                            </DetailRow>
                                            {sale.customerContact && (
                                                <DetailRow label="Contact">
                                                    {sale.customerContact}
                                                </DetailRow>
                                            )}
                                            <DetailRow label="Source">
                                                {
                                                    ORDER_SOURCE_LABELS[
                                                        sale.source
                                                    ]
                                                }
                                            </DetailRow>
                                            <DetailRow label="Status">
                                                {
                                                    SALE_STATE_LABELS[
                                                        sale.saleState
                                                    ]
                                                }
                                            </DetailRow>
                                            {sale.source === "ONLINE" && (
                                                <DetailRow label="Placed">
                                                    <DateText
                                                        value={sale.createdAt}
                                                    />
                                                </DetailRow>
                                            )}
                                            {sale.completedAt && (
                                                <DetailRow label="Date sold">
                                                    <DateText
                                                        value={sale.completedAt}
                                                    />
                                                </DetailRow>
                                            )}
                                            {sale.reviewedBy && (
                                                <DetailRow label="Handled by">
                                                    {sale.reviewedBy.name}
                                                </DetailRow>
                                            )}
                                            {sale.note && (
                                                <div className="flex flex-col gap-1 py-3">
                                                    <dt className="text-muted-foreground">
                                                        Note
                                                    </dt>
                                                    <dd className="whitespace-pre-wrap font-medium">
                                                        {sale.note}
                                                    </dd>
                                                </div>
                                            )}
                                            {sale.voidReason && (
                                                <div className="flex flex-col gap-1 py-3">
                                                    <dt className="text-muted-foreground">
                                                        Void reason
                                                    </dt>
                                                    <dd className="whitespace-pre-wrap font-medium">
                                                        {sale.voidReason}
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>

                                        {sale.saleState !== "COMPLETED" && (
                                            <div className="mt-4 border-t pt-4 text-sm">
                                                <p className="font-medium">
                                                    {sale.saleState === "VOIDED"
                                                        ? "Sale voided"
                                                        : "Items returned"}
                                                </p>
                                                <p className="mt-1 text-muted-foreground">
                                                    {sale.saleState === "VOIDED"
                                                        ? "Inventory was restored for all sale items."
                                                        : "Returned items were added back to inventory."}
                                                </p>
                                                {sale.auditEvent && (
                                                    <p className="mt-2 text-xs text-muted-foreground">
                                                        {sale.auditEvent
                                                            .action === "VOID"
                                                            ? "Void adjustment"
                                                            : "Return"}{" "}
                                                        recorded{" "}
                                                        <DateText
                                                            value={
                                                                sale.auditEvent
                                                                    .createdAt
                                                            }
                                                        />
                                                        {sale.auditEvent
                                                            .createdBy &&
                                                            ` by ${sale.auditEvent.createdBy}`}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        {canManage && (
                            <SaleActionDialog
                                number={sale.number}
                                action={action}
                                onClose={() => setAction(null)}
                            />
                        )}
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
