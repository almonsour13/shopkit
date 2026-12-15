import { cn } from "@/shared/lib/utils";

type ProgressBarProps = {
    value: number;
    label: string;
    className?: string;
    trackClassName?: string;
    indicatorClassName?: string;
};

// Usage: <ProgressBar value={stockPercent} label="Stock level" />
export function ProgressBar({
    value,
    label,
    className,
    trackClassName,
    indicatorClassName,
}: ProgressBarProps) {
    const normalizedValue = Number.isFinite(value)
        ? Math.min(100, Math.max(0, value))
        : 0;

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(normalizedValue)}
            className={cn(
                "h-2 overflow-hidden rounded-full bg-muted",
                trackClassName,
                className,
            )}
        >
            <div
                className={cn(
                    "h-full rounded-full transition-[width]",
                    indicatorClassName,
                )}
                style={{ width: `${normalizedValue}%` }}
            />
        </div>
    );
}
