import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type EmptyStateProps = {
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
};

// Usage: <EmptyState title="No products yet." action={<NewProductLink />} />
export function EmptyState({
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-16 text-center",
                className,
            )}
        >
            <div className="flex max-w-md flex-col gap-1">
                <p className="text-lg font-semibold text-foreground">
                    {title}
                </p>
                {description ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        {description}
                    </p>
                ) : null}
            </div>
            {action}
        </div>
    );
}
