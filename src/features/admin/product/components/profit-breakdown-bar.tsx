import { cn } from "@/shared/lib/utils";

type ProfitBreakdownBarProps = {
    costShare: number;
    losing: boolean;
    showProfit?: boolean;
    ariaLabel?: string;
    className?: string;
};

// Usage: <ProfitBreakdownBar costShare={costShare} losing={losing} />
export function ProfitBreakdownBar({
    costShare,
    losing,
    showProfit = true,
    ariaLabel,
    className,
}: ProfitBreakdownBarProps) {
    const normalizedCostShare = Number.isFinite(costShare)
        ? Math.min(100, Math.max(0, costShare))
        : 0;

    return (
        <div
            className={cn(
                "flex h-2 overflow-hidden rounded-full bg-muted",
                className,
            )}
            role={ariaLabel ? "img" : undefined}
            aria-label={ariaLabel}
            aria-hidden={ariaLabel ? undefined : true}
        >
            <div
                className={cn(
                    "h-full transition-[width]",
                    losing ? "bg-destructive" : "bg-muted-foreground/40",
                )}
                style={{ width: `${normalizedCostShare}%` }}
            />
            {showProfit && !losing ? (
                <div className="h-full flex-1 bg-primary" />
            ) : null}
        </div>
    );
}
