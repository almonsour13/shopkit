"use client";

import {
    ORDER_STATUS_BAR,
    ORDER_STATUS_LABELS,
    ORDER_STATUSES,
} from "@/features/admin/orders";
import { cn } from "@/shared/lib/utils";
import { useAdminDashboard } from "@/features/admin/dashboard/hooks/use-admin-dashboard";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { COMMON_COPY } from "@/shared/lib/copy";

export default function OrdersByStatusCard() {
    const query = useAdminDashboard();
    const total = query.data?.metrics.orders ?? 0;
    const counts = query.data?.ordersByStatus;

    return (
        <DashboardCard
            title="Orders by status"
            query={query}
            empty={total === 0 && COMMON_COPY.noOrdersYet}
        >
            <div className="flex flex-col gap-4">
                <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                    {ORDER_STATUSES.map((s) => {
                        const n = counts?.[s] ?? 0;
                        return n > 0 ? (
                            <div
                                key={s}
                                className={ORDER_STATUS_BAR[s]}
                                style={{ width: `${(n / total) * 100}%` }}
                                title={`${ORDER_STATUS_LABELS[s]}: ${n}`}
                            />
                        ) : null;
                    })}
                </div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {ORDER_STATUSES.map((s) => (
                        <li
                            key={s}
                            className="flex items-center justify-between gap-2"
                        >
                            <span className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        "size-2 rounded-full",
                                        ORDER_STATUS_BAR[s],
                                    )}
                                    aria-hidden
                                />
                                {ORDER_STATUS_LABELS[s]}
                            </span>
                            <span className="font-medium tabular-nums">
                                {counts?.[s] ?? 0}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </DashboardCard>
    );
}
