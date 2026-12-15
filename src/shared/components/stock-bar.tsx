import { ProgressBar } from "@/shared/components/progress-bar";
import { getStockState, STOCK_STATE_STYLES } from "@/shared/lib/stock-state";
import { cn } from "@/shared/lib/utils";

type StockBarProps = {
    stocks: number;
    lowStockAt: number;
    label?: string;
    showThreshold?: boolean;
    className?: string;
};

// Usage: <StockBar stocks={product.stocks} lowStockAt={product.lowStockAt} />
export function StockBar({
    stocks,
    lowStockAt,
    label = "Stock level",
    showThreshold = false,
    className,
}: StockBarProps) {
    const style = STOCK_STATE_STYLES[getStockState(stocks, lowStockAt)];
    const scale = Math.max(lowStockAt * 3, 1);
    const value = Math.min(100, Math.round((stocks / scale) * 100));
    const thresholdAt = Math.min(100, (lowStockAt / scale) * 100);

    return (
        <div className={cn("relative", className)}>
            <ProgressBar
                value={value}
                label={label}
                indicatorClassName={style.bgColor}
            />
            {showThreshold && lowStockAt > 0 ? (
                <span
                    className="absolute -top-1 h-4 w-px bg-foreground/40"
                    style={{ left: `${thresholdAt}%` }}
                    aria-hidden
                />
            ) : null}
        </div>
    );
}
