"use client";

import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import BackButton from "@/shared/components/back-button";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import Link from "next/link";
import { useState } from "react";
import OrderDetailsSkeleton from "../components/details/order-details-skeleton";
import OrderHero from "../components/details/order-hero";
import OrderItemsCard from "../components/details/order-items-card";
import OrderSummaryCard from "../components/details/order-summary-card";
import OrderTimelineCard from "../components/details/order-timeline-card";
import OrderStatusDialog from "../components/order-status-dialog";
import type { OrderStatus } from "../constants";
import { useAdminOrderDetails } from "../hooks/use-admin-order-details";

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
                <BackButton />
                <h1>{order ? `Order #${order.number}` : "Order details"}</h1>
            </AdminPageHeader>

            <AdminPageContent>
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
                    <div className="flex flex-col items-start gap-3 text-destructive">
                        <p>
                            {error
                                ? errorMessage(error)
                                : "Couldn't load this order."}
                        </p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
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
