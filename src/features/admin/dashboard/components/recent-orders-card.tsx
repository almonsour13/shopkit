"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useRecentOrders } from "@/features/admin/dashboard/hooks/use-recent-orders";
import { useHasPermission } from "@/features/auth";
import {
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
} from "@/features/admin/orders";
import { DateText } from "@/shared/components/date-text";
import { MoneyText } from "@/shared/components/money-text";
import { Badge } from "@/shared/components/ui/badge";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";

const HOUR = 60 * 60 * 1000;

function getPendingAge(createdAt: string) {
    const elapsed = Math.max(0, Date.now() - new Date(createdAt).getTime());
    const totalHours = Math.floor(elapsed / HOUR);
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    const age =
        days > 0
            ? `${days}d ${hours}h`
            : totalHours > 0
              ? `${totalHours}h`
              : `${Math.floor(elapsed / 60_000)}m`;

    if (totalHours >= 48) {
        return {
            label: `Overdue · ${age}`,
            className: "border-destructive/30 bg-destructive/10 text-destructive",
        };
    }

    if (totalHours >= 24) {
        return {
            label: `Needs attention · ${age}`,
            className: "border-amber-500/30 bg-amber-500/10 text-amber-700",
        };
    }

    return {
        label: `Waiting · ${age}`,
        className: "bg-muted text-muted-foreground",
    };
}

export default function RecentOrdersCard() {
    const canViewOrders = useHasPermission("orders.view");
    const query = useRecentOrders();
    const orders = query.data?.recentOrders ?? [];
    const pendingOrders = query.data?.pendingOrders ?? [];
    const isEmpty = orders.length === 0 && pendingOrders.length === 0;

    return (
        <DashboardCard
            title="Orders"
            action={
                canViewOrders
                    ? { href: "/admin/orders", label: "View all" }
                    : undefined
            }
            query={query}
            empty={isEmpty && COMMON_COPY.noOrdersYet}
        >
            <div className="flex flex-col gap-4">
                <section aria-labelledby="pending-review-heading">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3
                            id="pending-review-heading"
                            className="text-sm font-semibold"
                        >
                            Awaiting review
                        </h3>
                        {canViewOrders && pendingOrders.length > 0 && (
                            <Link
                                href="/admin/orders?status=PENDING"
                                className="text-xs text-primary underline-offset-2 hover:underline"
                            >
                                Review queue
                            </Link>
                        )}
                    </div>

                    {pendingOrders.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No orders are waiting for review.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {pendingOrders.map((order) => {
                                const age = getPendingAge(order.createdAt);

                                return (
                                    <li
                                        key={order.id}
                                        className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex min-w-0 flex-col gap-0.5">
                                            {canViewOrders ? (
                                                <Link
                                                    href={`/admin/orders/${order.number}`}
                                                    className="font-medium hover:underline"
                                                >
                                                    Order #{order.number}
                                                </Link>
                                            ) : (
                                                <span className="font-medium">
                                                    Order #{order.number}
                                                </span>
                                            )}
                                            <span className="text-xs text-muted-foreground">
                                                <MoneyText value={order.total} />{" "}
                                                · <DateText value={order.createdAt} />
                                            </span>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={cn(
                                                "shrink-0 whitespace-nowrap",
                                                age.className,
                                            )}
                                        >
                                            {age.label}
                                        </Badge>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                {orders.length > 0 && (
                    <section
                        aria-labelledby="recent-orders-heading"
                        className="border-t pt-4"
                    >
                        <h3
                            id="recent-orders-heading"
                            className="mb-2 text-sm font-semibold"
                        >
                            Latest processed
                        </h3>
                        <ul className="divide-y">
                            {orders.map((order) => (
                                <li
                                    key={order.id}
                                    className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
                                >
                                    <div className="flex min-w-0 flex-col gap-0.5">
                                        {canViewOrders ? (
                                            <Link
                                                href={`/admin/orders/${order.number}`}
                                                className="font-medium hover:underline"
                                            >
                                                Order #{order.number}
                                            </Link>
                                        ) : (
                                            <span className="font-medium">
                                                Order #{order.number}
                                            </span>
                                        )}
                                        <p className="text-xs text-muted-foreground">
                                            <DateText value={order.createdAt} />
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <Badge
                                            className={cn(
                                                ORDER_STATUS_STYLES[order.status],
                                            )}
                                        >
                                            {ORDER_STATUS_LABELS[order.status]}
                                        </Badge>
                                        <span className="w-24 text-right font-medium tabular-nums">
                                            <MoneyText value={order.total} />
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </DashboardCard>
    );
}
