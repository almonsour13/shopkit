import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

type ErrorStateProps = {
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
    retrySize?: "default" | "sm";
    className?: string;
};

export function ErrorState({
    message,
    onRetry,
    retryLabel = "Try again",
    retrySize = "default",
    className,
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={cn(
                "flex flex-col items-start gap-3 p-6 text-destructive",
                className,
            )}
        >
            <p>{message}</p>
            {onRetry ? (
                <Button variant="outline" size={retrySize} onClick={onRetry}>
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    );
}
