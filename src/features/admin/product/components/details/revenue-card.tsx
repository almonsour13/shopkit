"use client";

import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { useProductRevenue } from "../../hooks/use-product-revenue";

function Stat({
    label,
    value,
    negative,
}: {
    label: string;
    value: string;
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
                    <div className="flex flex-col items-start gap-2">
                        <p className="text-sm text-destructive">
                            {errorMessage(error)}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : data.allTime.orders === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No approved orders for this product yet.
                    </p>
                ) : (
                    <div className="space-y-5">
                        <section aria-label={`Last ${data.days} days`}>
                            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Last {data.days} days
                            </h3>
                            <dl className="grid grid-cols-3 gap-2">
                                <Stat
                                    label="Revenue"
                                    value={formatMoney(data.recent.revenue)}
                                />
                                <Stat
                                    label="Profit"
                                    value={formatMoney(data.recent.profit)}
                                    negative={data.recent.profit < 0}
                                />
                                <Stat
                                    label="Units sold"
                                    value={data.recent.units.toLocaleString()}
                                />
                            </dl>
                        </section>

                        <section aria-label="All time">
                            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                All time
                            </h3>
                            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                <Stat
                                    label="Revenue"
                                    value={formatMoney(data.allTime.revenue)}
                                />
                                <Stat
                                    label="Profit"
                                    value={formatMoney(data.allTime.profit)}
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
