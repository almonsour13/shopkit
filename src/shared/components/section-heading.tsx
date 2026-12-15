import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type SectionHeadingProps = {
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    action?: ReactNode;
    as?: "h2" | "h3";
    align?: "start" | "center";
    className?: string;
    titleClassName?: string;
    descriptionClassName?: string;
};

// Usage: <SectionHeading title="Featured products" description="From our catalog." />
export function SectionHeading({
    title,
    description,
    icon,
    action,
    as: Heading = "h2",
    align = "start",
    className,
    titleClassName,
    descriptionClassName,
}: SectionHeadingProps) {
    const centered = align === "center";

    return (
        <div
            className={cn(
                "flex flex-col gap-2",
                action && "sm:flex-row sm:items-end sm:justify-between sm:gap-4",
                centered && "items-center text-center",
                className,
            )}
        >
            <div
                className={cn(
                    "flex min-w-0 flex-col gap-2",
                    centered && "items-center",
                )}
            >
                <Heading
                    className={cn(
                        "text-balance text-2xl font-semibold tracking-tight",
                        titleClassName,
                    )}
                >
                    {icon ? (
                        <span className="flex items-center gap-2">
                            {icon}
                            {title}
                        </span>
                    ) : (
                        title
                    )}
                </Heading>
                {description ? (
                    <p
                        className={cn(
                            "text-pretty text-sm leading-relaxed text-muted-foreground",
                            descriptionClassName,
                        )}
                    >
                        {description}
                    </p>
                ) : null}
            </div>
            {action}
        </div>
    );
}
