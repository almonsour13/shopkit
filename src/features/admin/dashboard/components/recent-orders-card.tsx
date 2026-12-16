"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useRecentOrders } from "@/features/admin/dashboard/hooks/use-recent-orders";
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

export default function RecentOrdersCard() {
    const query = useRecentOrders();
    const orders = query.data ?? [];

    return (
        <DashboardCard
            title="Recent orders"
            action={{ href: "/admin/orders", label: "View all" }}
            query={query}
            empty={orders.length === 0 && COMMON_COPY.noOrdersYet}
        >
            <ul className="divide-y">
                {orders.map((o) => (
                    <li
                        key={o.id}
                        className="flex items-center justify-between gap-4 py-3  first:pt-0"
                    >
                        <div className="flex min-w-0 flex-col gap-1">
                            <Link
                                href={`/admin/orders/${o.number}`}
                                className="font-medium hover:underline"
                            >
                                Order #{o.number}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                                <DateText value={o.createdAt} />
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                            <Badge
                                className={cn(ORDER_STATUS_STYLES[o.status])}
                            >
                                {ORDER_STATUS_LABELS[o.status]}
                            </Badge>
                            <span className="w-24 text-right font-medium tabular-nums">
                                <MoneyText value={o.total} />
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </DashboardCard>
    );
}
