"use client";

import {
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
} from "@/features/admin/orders";
import { Badge } from "@/shared/components/ui/badge";
import { DateText } from "@/shared/components/date-text";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useRecentOrders } from "@/features/admin/dashboard/hooks/use-recent-orders";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";

export default function RecentOrdersCard() {
    const query = useRecentOrders();
    const orders = query.data ?? [];

    return (
        <DashboardCard
            title="Recent orders"
            action={{ href: "/admin/orders", label: "View all" }}
            query={query}
            empty={orders.length === 0 && "No orders yet."}
        >
            <ul className="divide-y">
                {orders.map((o) => (
                    <li
                        key={o.id}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                        <div className="min-w-0 space-y-0.5">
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
