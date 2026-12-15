import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type PageHeaderProps = {
    title: ReactNode;
    description?: ReactNode;
    eyebrow?: ReactNode;
    action?: ReactNode;
    className?: string;
    titleClassName?: string;
    descriptionClassName?: string;
};

// Usage: <PageHeader title="Products" description="Browse the catalog." />
export function PageHeader({
    title,
    description,
    eyebrow,
    action,
    className,
    titleClassName,
    descriptionClassName,
}: PageHeaderProps) {
    return (
        <header
            className={cn(
                "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
                className,
            )}
        >
            <div className="flex min-w-0 flex-col gap-2">
                {eyebrow ? (
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {eyebrow}
                    </div>
                ) : null}
                <h1
                    className={cn(
                        "text-balance text-3xl font-semibold tracking-tight md:text-4xl",
                        titleClassName,
                    )}
                >
                    {title}
                </h1>
                {description ? (
                    <p
                        className={cn(
                            "max-w-prose text-pretty leading-relaxed text-muted-foreground",
                            descriptionClassName,
                        )}
                    >
                        {description}
                    </p>
                ) : null}
            </div>
            {action}
        </header>
    );
}
