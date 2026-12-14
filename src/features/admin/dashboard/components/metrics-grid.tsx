"use client";

import { type StockState } from "@/features/admin/inventory/constants";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardAction,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import {
    AlertTriangle,
    Banknote,
    ChevronRight,
    Package,
    ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useDashboardMetrics } from "../hooks/use-dashboard-metrics";

const GRID = "grid gap-4 grid-cols-2 lg:grid-cols-4";

type MetricState = Exclude<StockState, "ok">;

const STATE_STYLES: Record<
    MetricState,
    { value: string; detail: string; card: string }
> = {
    out: {
        value: "text-destructive",
        detail: "text-destructive",
        card: "border-destructive/40",
    },
    low: {
        value: "text-amber-600 dark:text-amber-500",
        detail: "text-amber-600 dark:text-amber-500",
        card: "border-amber-500/40",
    },
};

export default function MetricsGrid() {
    const { data, isPending, isError, error, refetch } = useDashboardMetrics();

    if (isPending) {
        return (
            <div className={GRID} aria-busy="true" aria-live="polite">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-32 animate-pulse rounded-xl bg-muted"
                    />
                ))}
                <span className="sr-only">Loading metrics...</span>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">
                <p className="text-sm">{errorMessage(error)}</p>
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                    Try again
                </Button>
            </div>
        );
    }

    const lowStockState: MetricState | undefined =
        data.out > 0 ? "out" : data.attention > 0 ? "low" : undefined;

    const metrics: {
        label: string;
        value: string | number;
        detail: string;
        icon: typeof Package;
        href?: string;
        state?: MetricState;
    }[] = [
        {
            label: "Revenue",
            value: formatMoney(data.revenue),
            detail: "Approved and completed",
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
            {metrics.map(
                ({ label, value, detail, icon: Icon, href, state }) => {
                    const style = state ? STATE_STYLES[state] : undefined;

                    const card = (
                        <Card
                            className={cn(
                                "group h-full gap-3 transition-colors",
                                style?.card,
                                href && "hover:bg-muted/60",
                            )}
                        >
                            <CardHeader>
                                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                                    {label}
                                </CardDescription>
                                <CardTitle
                                    className={cn(
                                        "text-2xl font-semibold tabular-nums tracking-tight md:text-3xl",
                                        style?.value,
                                    )}
                                >
                                    {value}
                                </CardTitle>
                                <CardAction className="">
                                    <Icon
                                        className="size-5 text-muted-foreground"
                                        aria-hidden
                                    />
                                </CardAction>
                                <CardDescription
                                    className={cn(
                                        "flex items-center justify-between gap-2 text-xs",
                                        style?.detail,
                                    )}
                                >
                                    <span className="line-clamp-1">
                                        {detail}
                                    </span>
                                    {href && (
                                        <ChevronRight
                                            className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                            aria-hidden
                                        />
                                    )}
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    );

                    return href ? (
                        <Link
                            key={label}
                            href={href}
                            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            {card}
                        </Link>
                    ) : (
                        <div key={label}>{card}</div>
                    );
                },
            )}
        </div>
    );
}
