"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import OrderEditForm from "@/features/admin/orders/components/edit/order-edit-form";
import OrderEditSkeleton from "@/features/admin/orders/components/edit/order-edit-skeleton";
import {
    isOrderEditable,
    ORDER_STATUS_LABELS,
} from "@/features/admin/orders/constants";
import { useAdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { BackButton } from "@/shared/components/back-button";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { StatusPanel } from "@/shared/components/status-panel";
import { buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function OrderEditPage() {
    const { number } = useParams<{ number: string }>();
    const {
        data: order,
        isPending,
        isError,
        isNotFound,
        error,
        refetch,
    } = useAdminOrderDetails();

    return (
        <AdminPage>
            <AdminPageHeader title="Edit order" hideMenu>
                <BackButton fallbackUrl={`/admin/orders/${number}`} />
                <h1>{order ? `Edit order #${order.number}` : "Edit order"}</h1>
            </AdminPageHeader>

            <AdminPageContent contentClassName="pb-8">
                {isPending ? (
                    <OrderEditSkeleton />
                ) : isNotFound ? (
                    <EmptyState
                        title="Order not found."
                        action={
                            <Link
                                href="/admin/orders"
                                className={buttonVariants({
                                    variant: "outline",
                                })}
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
                        variant="panel"
                    />
                ) : !isOrderEditable(order.status) ? (
                    <StatusPanel
                        icon={Lock}
                        title="This order can't be edited"
                        description={`Only pending orders can be edited. Order #${order.number} is already ${ORDER_STATUS_LABELS[order.status].toLowerCase()}.`}
                    >
                        <Link
                            href={`/admin/orders/${order.number}`}
                            className={buttonVariants({ variant: "outline" })}
                        >
                            View order
                        </Link>
                    </StatusPanel>
                ) : (
                    <OrderEditForm key={order.id} order={order} />
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
