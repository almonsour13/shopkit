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
    ClipboardCheck,
    ShoppingBag,
} from "lucide-react";
import { useDashboardMetrics } from "@/features/admin/dashboard/hooks/use-dashboard-metrics";
import { useHasPermission } from "@/features/auth";

const GRID = "grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4";

type MetricState = Exclude<StockState, "ok">;

export default function MetricsGrid({ days }: { days: 7 | 30 | 90 }) {
    const { data, isPending, isError, error, refetch } = useDashboardMetrics(days);
    const canViewSales = useHasPermission("sales.view");
    const canViewOrders = useHasPermission("orders.view");
    const canViewInventory = useHasPermission("inventory.view");

    if (isPending) {
        return (
            <div className={GRID} aria-busy="true" aria-live="polite">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-28" />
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
        icon: typeof Banknote;
        href?: string;
        tone: "default" | "warning" | "destructive";
    }[] = [
        {
            label: "Revenue",
            value: <MoneyText value={data.revenue} />,
            detail: `Net of returns · last ${days} days`,
            href: canViewSales ? "/admin/sales" : undefined,
            icon: Banknote,
            tone: "default",
        },
        {
            label: "Orders placed",
            value: data.orders,
            detail: `Any status · last ${days} days`,
            href: canViewOrders ? "/admin/orders" : undefined,
            icon: ShoppingBag,
            tone: "default",
        },
        {
            label: "Awaiting review",
            value: data.pendingOrders,
            detail:
                data.pendingOrders > 0 ? "Needs a decision" : "All caught up",
            href: canViewOrders ? "/admin/orders?status=PENDING" : undefined,
            icon: ClipboardCheck,
            tone: data.pendingOrders > 0 ? "warning" : "default",
        },
        {
            label: "Low stock",
            value: data.attention,
            detail:
                data.out > 0 ? `${data.out} out of stock` : "Running low",
            href: canViewInventory ? "/admin/inventory" : undefined,
            icon: AlertTriangle,
            tone:
                lowStockState === "out"
                    ? "destructive"
                    : lowStockState === "low"
                      ? "warning"
                      : "default",
        },
    ];

    return (
        <div className={GRID}>
            {metrics.map(({ label, value, detail, icon, href, tone }) => (
                <StatBlock
                    key={label}
                    label={label}
                    value={value}
                    detail={detail}
                    icon={icon}
                    href={href}
                    tone={tone}
                />
            ))}
        </div>
    );
}
