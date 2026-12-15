import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
import { cn } from "@/shared/lib/utils";
import { ArrowRight } from "lucide-react";

type StockChangePreviewProps = {
    currentStock: number;
    lowStockAt: number;
    quantity: number;
    isValidQuantity: boolean;
    newStock: number | null;
};

export default function StockChangePreview({
    currentStock,
    lowStockAt,
    quantity,
    isValidQuantity,
    newStock,
}: StockChangePreviewProps) {
    const currentState = getStockState(currentStock, lowStockAt);
    const currentStyle = STOCK_STATE_STYLES[currentState];
    const newStyle = newStock !== null
        ? STOCK_STATE_STYLES[getStockState(newStock, lowStockAt)]
        : null;

    return (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 p-4">
            <div className="flex flex-col gap-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Current</p>
                <p className={cn("text-2xl font-semibold tabular-nums tracking-tight", currentState !== "ok" && currentStyle.text)}>
                    {currentStock}
                </p>
                {currentState !== "ok" && (
                    <p className={cn("text-xs font-medium", currentStyle.text)}>
                        {currentState === "out" ? "Out of stock" : "Low stock"}
                    </p>
                )}
            </div>
            <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="flex flex-col gap-1 text-right">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">New</p>
                <p className={cn("text-2xl font-semibold tabular-nums tracking-tight", newStyle?.text)}>
                    {newStock ?? "—"}
                </p>
                {isValidQuantity && (
                    <p className="text-xs font-medium tabular-nums text-primary">+{quantity}</p>
                )}
            </div>
        </div>
    );
}
