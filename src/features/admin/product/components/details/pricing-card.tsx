// pricing-card.tsx
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";

export default function PricingCard({
    price: rawPrice,
    costPrice: rawCost,
}: {
    price: number | string;
    costPrice: number | string;
}) {
    // decimals can arrive as strings, so convert before any math
    const price = Number(rawPrice);
    const costPrice = Number(rawCost);
    const profit = price - costPrice;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const losing = profit < 0;

    // share of the selling price that is cost, clamped for the bar
    const costShare =
        price > 0 ? Math.min(100, Math.max(0, (costPrice / price) * 100)) : 0;

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Selling price
                        </p>
                        <p className="text-3xl font-semibold tabular-nums tracking-tight">
                            <MoneyText value={price} />
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Margin
                        </p>
                        <p
                            className={cn(
                                "text-2xl font-semibold tabular-nums",
                                losing
                                    ? "text-destructive"
                                    : "text-emerald-600 dark:text-emerald-500",
                            )}
                        >
                            {margin.toFixed(1)}%
                        </p>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div
                        className="flex h-2 overflow-hidden rounded-full bg-muted"
                        role="img"
                        aria-label={`Cost is ${costShare.toFixed(0)}% of the selling price`}
                    >
                        <div
                            className={cn(
                                "h-full transition-[width]",
                                losing
                                    ? "bg-destructive"
                                    : "bg-muted-foreground/40",
                            )}
                            style={{ width: `${costShare}%` }}
                        />
                        {!losing && (
                            <div className="h-full flex-1 bg-emerald-500" />
                        )}
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Cost</span>
                        <span>Profit</span>
                    </div>
                </div>

                <dl className="grid grid-cols-2 gap-4 border-t pt-4">
                    <div>
                        <dt className="text-xs text-muted-foreground">
                            Cost price
                        </dt>
                        <dd className="text-lg font-semibold tabular-nums">
                            <MoneyText value={costPrice} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs text-muted-foreground">
                            Profit / unit
                        </dt>
                        <dd
                            className={cn(
                                "text-lg font-semibold tabular-nums",
                                losing && "text-destructive",
                            )}
                        >
                            <MoneyText value={profit} />
                        </dd>
                    </div>
                </dl>
            </CardContent>
        </Card>
    );
}
