import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";

type ErrorStateProps = {
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
    retrySize?: "default" | "sm";
    /**
     * "plain" is bare text for use inside a card, "panel" matches EmptyState
     * for whole-page failures, "compact" is a tinted box for a section that
     * failed while the rest of the page loaded.
     */
    variant?: "plain" | "panel" | "compact";
    className?: string;
};

const VARIANT_CLASSES = {
    plain: "items-start gap-3 p-6",
    panel: "flex-1 items-center justify-center gap-4 rounded-md border border-dashed border-destructive/30 px-6 py-16 text-center",
    compact:
        "items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm",
} as const;

// Usage: <ErrorState variant="panel" message={errorMessage(error)} onRetry={refetch} />
export function ErrorState({
    message,
    onRetry,
    retryLabel = COMMON_COPY.tryAgain,
    retrySize,
    variant = "plain",
    className,
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={cn(
                "flex flex-col text-destructive",
                VARIANT_CLASSES[variant],
                className,
            )}
        >
            <p className="text-pretty">{message}</p>
            {onRetry ? (
                <Button
                    type="button"
                    variant="outline"
                    size={retrySize ?? (variant === "compact" ? "sm" : "default")}
                    onClick={onRetry}
                >
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    );
}
