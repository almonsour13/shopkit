import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

type ErrorStateProps = {
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
    className?: string;
};

export function ErrorState({
    message,
    onRetry,
    retryLabel = "Try again",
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
                <Button variant="outline" onClick={onRetry}>
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    );
}
