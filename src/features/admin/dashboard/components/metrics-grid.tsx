"use client";

import type { StockState } from "@/shared/types/stock-state";
import { ErrorState } from "@/shared/components/error-state";
import { StatBlock } from "@/shared/components/stat-block";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { errorMessage } from "@/shared/lib/api";
import { MoneyText } from "@/shared/components/money-text";
import type { ReactNode } from "react";
import {
    AlertTriangle,
    Banknote,
    Package,
    ShoppingBag,
} from "lucide-react";
import { useDashboardMetrics } from "@/features/admin/dashboard/hooks/use-dashboard-metrics";

const GRID = "grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4";

type MetricState = Exclude<StockState, "ok">;

export default function MetricsGrid({ days }: { days: 7 | 30 | 90 }) {
    const { data, isPending, isError, error, refetch } = useDashboardMetrics(days);

    if (isPending) {
        return (
            <div className={GRID} aria-busy="true" aria-live="polite">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-32" />
                ))}
                <span className="sr-only">Loading metrics...</span>
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                message={errorMessage(error)}
                onRetry={() => refetch()}
                retrySize="sm"
                className="gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
            />
        );
    }

    const lowStockState: MetricState | undefined =
        data.out > 0 ? "out" : data.attention > 0 ? "low" : undefined;

    const metrics: {
        label: string;
        value: ReactNode;
        detail: string;
        icon: typeof Package;
        href?: string;
        state?: MetricState;
    }[] = [
        {
            label: "Revenue",
            value: <MoneyText value={data.revenue} />,
            detail: `${days}-day approved/completed orders; voids excluded, returns not netted`,
            href: "/admin/sales",
            icon: Banknote,
        },
        {
            label: "Orders",
            value: data.orders,
            detail: `${data.pendingOrders} pending`,
            icon: ShoppingBag,
            href: "/admin/orders",
        },
        {
            label: "Products",
            value: data.products,
            detail: `${data.activeProducts} active`,
            icon: Package,
            href: "/admin/products",
        },
        {
            label: "Low stock",
            value: data.attention,
            detail:
                data.out > 0 ? `${data.out} out of stock` : "Needs attention",
            icon: AlertTriangle,
            href: "/admin/inventory",
            state: lowStockState,
        },
    ];

    return (
        <div className={GRID}>
            {metrics.map(({ label, value, detail, icon, href, state }) => (
                <StatBlock
                    key={label}
                    label={label}
                    value={value}
                    detail={detail}
                    icon={icon}
                    href={href}
                    tone={
                        state === "out"
                            ? "destructive"
                            : state === "low"
                              ? "warning"
                              : "default"
                    }
                />
            ))}
        </div>
    );
}
