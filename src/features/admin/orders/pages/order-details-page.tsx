"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { buttonVariants } from "@/shared/components/ui/button";
import { ErrorState } from "@/shared/components/error-state";
import { errorMessage } from "@/shared/lib/api";
import Link from "next/link";
import { useState } from "react";
import OrderDetailsSkeleton from "@/features/admin/orders/components/details/order-details-skeleton";
import OrderHero from "@/features/admin/orders/components/details/order-hero";
import OrderItemsCard from "@/features/admin/orders/components/details/order-items-card";
import OrderSummaryCard from "@/features/admin/orders/components/details/order-summary-card";
import OrderTimelineCard from "@/features/admin/orders/components/details/order-timeline-card";
import OrderStatusDialog from "@/features/admin/orders/components/order-status-dialog";
import type { OrderStatus } from "@/features/admin/orders/constants";
import { useAdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";

export default function OrderDetailsPage() {
    // hooks first, before any conditional rendering
    const [target, setTarget] = useState<OrderStatus | null>(null);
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
            <AdminPageHeader title="Order details" hideMenu>
                <Link
                    href="/admin/orders"
                    className={buttonVariants({ variant: "outline" })}
                >
                    Back to orders
                </Link>
                <h1>{order ? `Order #${order.number}` : "Order details"}</h1>
            </AdminPageHeader>

            <AdminPageContent>
                {/* Reset standalone ErrorState padding inside AdminPageContent. */}
                {isPending ? (
                    <OrderDetailsSkeleton />
                ) : isNotFound ? (
                    <div className="flex flex-col items-start gap-3">
                        <p className="text-muted-foreground">
                            Order not found.
                        </p>
                        <Link
                            href="/admin/orders"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Back to orders
                        </Link>
                    </div>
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
                        <OrderHero order={order} onAction={setTarget} />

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

                        <OrderStatusDialog
                            key={target}
                            order={order}
                            target={target}
                            onClose={() => setTarget(null)}
                        />
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
