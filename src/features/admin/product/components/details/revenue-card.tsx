"use client";

import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { MoneyText } from "@/shared/components/money-text";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { useProductRevenue } from "@/features/admin/product/hooks/use-product-revenue";

function Stat({
    label,
    value,
    negative,
}: {
    label: string;
    value: ReactNode;
    negative?: boolean;
}) {
    return (
        <div className="rounded-md border bg-muted/50 p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd
                className={cn(
                    "text-lg font-semibold tabular-nums",
                    negative && "text-destructive",
                )}
            >
                {value}
            </dd>
        </div>
    );
}

export default function RevenueCard() {
    const { data, isPending, isError, error, refetch } = useProductRevenue();

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Revenue</CardTitle>
            </CardHeader>
            <CardContent>
                {/* Reset standalone ErrorState padding inside CardContent. */}
                {isPending ? (
                    <div className="grid grid-cols-2 gap-2" aria-busy="true">
                        {Array.from({ length: 4 }, (_, i) => (
                            <div
                                key={i}
                                className="h-16 animate-pulse rounded-lg bg-muted"
                            />
                        ))}
                        <span className="sr-only">Loading revenue...</span>
                    </div>
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                        retrySize="sm"
                        className="gap-2 p-0 text-sm"
                    />
                ) : data.allTime.orders === 0 ? (
                    <EmptyState
                        title="No approved orders for this product yet."
                        className="rounded-none border-0 px-0 py-6"
                    />
                ) : (
                    <div className="flex flex-col gap-5">
                        <section
                            aria-label={`Last ${data.days} days`}
                            className="flex flex-col gap-2"
                        >
                            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Last {data.days} days
                            </h3>
                            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                <Stat
                                    label="Revenue"
                                    value={<MoneyText value={data.recent.revenue} />}
                                />
                                <Stat
                                    label="Profit"
                                    value={<MoneyText value={data.recent.profit} />}
                                    negative={data.recent.profit < 0}
                                />
                                <Stat
                                    label="Units sold"
                                    value={data.recent.units.toLocaleString()}
                                />
                            </dl>
                        </section>

                        <section aria-label="All time" className="flex flex-col gap-2">
                            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                All time
                            </h3>
                            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                <Stat
                                    label="Revenue"
                                    value={<MoneyText value={data.allTime.revenue} />}
                                />
                                <Stat
                                    label="Profit"
                                    value={<MoneyText value={data.allTime.profit} />}
                                    negative={data.allTime.profit < 0}
                                />
                                <Stat
                                    label="Units sold"
                                    value={data.allTime.units.toLocaleString()}
                                />
                                <Stat
                                    label="Orders"
                                    value={data.allTime.orders.toLocaleString()}
                                />
                            </dl>
                        </section>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
