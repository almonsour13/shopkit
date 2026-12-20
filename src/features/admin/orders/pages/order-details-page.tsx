"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import OrderDetailsSkeleton from "@/features/admin/orders/components/details/order-details-skeleton";
import OrderHero from "@/features/admin/orders/components/details/order-hero";
import OrderItemsCard from "@/features/admin/orders/components/details/order-items-card";
import OrderSummaryCard from "@/features/admin/orders/components/details/order-summary-card";
import OrderTimelineCard from "@/features/admin/orders/components/details/order-timeline-card";
import OrderStatusDialog from "@/features/admin/orders/components/order-status-dialog";
import type { OrderStatus } from "@/features/admin/orders/constants";
import { useAdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { useHasPermission } from "@/features/auth";
import { BackButton } from "@/shared/components/back-button";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import Link from "next/link";
import { useState } from "react";

export default function OrderDetailsPage() {
    // hooks first, before any conditional rendering
    const [target, setTarget] = useState<OrderStatus | null>(null);
    const canManage = useHasPermission("orders.manage");
    const {
        data: order,
        isPending,
        isError,
        isNotFound,
        error,
        refetch,
    } = useAdminOrderDetails();

    const items = order?.items ?? [];
    const units = items.reduce((n, i) => n + i.quantity, 0);

    return (
        <AdminPage>
            <AdminPageHeader
                title={order ? `Order #${order.number}` : "Order details"}
                hideMenu
            >
                {/* Opened from a bookmark or a new tab there is nothing to go back to,
                    so go to the order list instead of the storefront. */}
                <BackButton fallbackUrl="/admin/orders" />
                <h1>{order ? `Order #${order.number}` : "Order details"}</h1>
            </AdminPageHeader>

            <AdminPageContent>
                {/* Reset standalone ErrorState padding inside AdminPageContent. */}
                {isPending ? (
                    <OrderDetailsSkeleton />
                ) : isNotFound ? (
                    <EmptyState
                        title="Order not found."
                        action={
                            <Link
                                href="/admin/orders"
                                className={buttonVariants({ variant: "outline" })}
                            >
                                Back to orders
                            </Link>
                        }
                    />
                ) : isError || !order ? (
                    <ErrorState
                        message={
                            error
                                ? errorMessage(error)
                                : "Couldn't load this order."
                        }
                        onRetry={() => refetch()}
                        className="p-0"
                    />
                ) : (
                    <>
                        <OrderHero
                            order={order}
                            onAction={setTarget}
                            canManage={canManage}
                        />

                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                            <OrderItemsCard
                                items={items}
                                showStock={order.status === "PENDING"}
                            />
                            <div className="flex min-w-0 flex-1 flex-col gap-4">
                                <OrderSummaryCard
                                    products={items.length}
                                    units={units}
                                    total={order.total}
                                />
                                <OrderTimelineCard order={order} />
                            </div>
                        </div>

                        {canManage && (
                            <OrderStatusDialog
                                key={target}
                                order={order}
                                target={target}
                                onClose={() => setTarget(null)}
                            />
                        )}
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
