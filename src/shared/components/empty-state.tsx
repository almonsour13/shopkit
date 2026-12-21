import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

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
                "flex-1 flex flex-col justify-center items-center gap-4 rounded-md border border-dashed px-6 py-16 text-center",
                className,
            )}
        >
            <div className="flex max-w-md flex-col gap-1">
                <p className="text-lg font-semibold text-foreground">{title}</p>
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
