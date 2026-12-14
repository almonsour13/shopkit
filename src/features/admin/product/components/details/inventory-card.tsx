// inventory-card.tsx
import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/features/admin/inventory/constants";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import { PackagePlus } from "lucide-react";

type Props = {
    stocks: number;
    lowStockAt: number;
    onAddStock: () => void;
};

export default function InventoryCard({
    stocks,
    lowStockAt,
    onAddStock,
}: Props) {
    const state = getStockState(stocks, lowStockAt);
    const style = STOCK_STATE_STYLES[state];

    const label =
        state === "out"
            ? "Out of stock"
            : state === "low"
              ? "Low stock"
              : "In stock";

    // the bar is full at 3x the low-stock threshold
    const scale = Math.max(lowStockAt * 3, 1);
    const percent = Math.min(100, Math.round((stocks / scale) * 100));
    const thresholdAt = Math.min(100, (lowStockAt / scale) * 100);

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Inventory</CardTitle>
                <CardAction>
                    <Button
                        type="button"
                        size="sm"
                        variant={state === "ok" ? "outline" : "default"}
                        onClick={onAddStock}
                    >
                        <PackagePlus className="size-4" aria-hidden />
                        Add stock
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            On hand
                        </p>
                        <p className="text-4xl font-semibold tabular-nums tracking-tight">
                            {stocks}
                            <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                {stocks === 1 ? "unit" : "units"}
                            </span>
                        </p>
                    </div>
                    <p className={cn("pb-1 text-sm font-semibold", style.text)}>
                        {label}
                    </p>
                </div>

                <div className="space-y-1.5">
                    <div className="relative">
                        <div
                            className="h-2 overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-label="Stock level"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={percent}
                        >
                            <div
                                className={cn(
                                    "h-full rounded-full transition-[width]",
                                    style.bgColor,
                                )}
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                        {lowStockAt > 0 && (
                            <span
                                className="absolute -top-1 h-4 w-px bg-foreground/40"
                                style={{ left: `${thresholdAt}%` }}
                                aria-hidden
                            />
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Low-stock alert at {lowStockAt} units
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
