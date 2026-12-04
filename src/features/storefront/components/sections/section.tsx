import ContentContainer from "@/shared/components/content-container";
import { cn } from "@/shared/lib/utils";
import { useId, type ReactNode } from "react";

type Props = {
    title: string;
    description?: string;
    /** Right-aligned header action, e.g. a "View all" link. */
    action?: ReactNode;
    align?: "left" | "center";
    tone?: "default" | "muted";
    className?: string;
    children: ReactNode;
};

/**
 * Shared wrapper for every home page section, so padding, heading size and
 * header layout stay consistent in one place.
 */
export function Section({
    title,
    description,
    action,
    align = "left",
    tone = "default",
    className,
    children,
}: Props) {
    const headingId = useId();
    const centered = align === "center";

    return (
        <section
            aria-labelledby={headingId}
            className={cn(
                "px-4 py-10 md:py-14",
                tone === "muted" && "border-t bg-muted/40",
                className,
            )}
        >
            <ContentContainer className="flex flex-col gap-8">
                <header
                    className={cn(
                        "flex gap-4",
                        centered
                            ? "flex-col items-center text-center"
                            : "items-end justify-between",
                    )}
                >
                    <div
                        className={cn(
                            "flex flex-col gap-2",
                            centered && "items-center",
                        )}
                    >
                        <h2
                            id={headingId}
                            className="text-2xl font-bold tracking-tight md:text-3xl"
                        >
                            {title}
                        </h2>
                        {description && (
                            <p
                                className={cn(
                                    "text-muted-foreground",
                                    centered && "max-w-md",
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                    {action}
                </header>

                {children}
            </ContentContainer>
        </section>
    );
}
