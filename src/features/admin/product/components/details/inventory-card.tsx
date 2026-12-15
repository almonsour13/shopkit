// inventory-card.tsx
import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { StockBar } from "@/shared/components/stock-bar";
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
            <CardContent className="flex flex-col gap-4">
                <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            On hand
                        </p>
                        <p className="text-4xl font-semibold tabular-nums tracking-tight">
                            {stocks}
                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                {stocks === 1 ? "unit" : "units"}
                            </span>
                        </p>
                    </div>
                    <p className={cn("pb-1 text-sm font-semibold", style.text)}>
                        {label}
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <StockBar
                        stocks={stocks}
                        lowStockAt={lowStockAt}
                        label="Stock level"
                        showThreshold
                    />
                    <p className="text-xs text-muted-foreground">
                        Low-stock alert at {lowStockAt} units
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
