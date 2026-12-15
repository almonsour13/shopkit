import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type EmptyStateProps = {
    children: ReactNode;
    action?: ReactNode;
    className?: string;
};

export function EmptyState({ children, action, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center gap-3 p-10 text-center text-muted-foreground",
                className,
            )}
        >
            {children}
            {action}
        </div>
    );
}
