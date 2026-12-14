"use client";

import { useScrollEdges } from "@/shared/hooks/use-scroll-edges";
import { cn } from "@/shared/lib/utils";
import { type ReactNode } from "react";

type ScrollAreaEdgeFadeProps = {
    children: ReactNode;
    orientation?: "horizontal" | "vertical";
    /** Hide the native scrollbar. Defaults to true. */
    hideScrollbar?: boolean;
    /** Applied to the outer `relative` wrapper (use it for flex-1, min-w-0, etc.). */
    wrapperClassName?: string;
    /** Applied to both fade overlays (use it to change the fade color, e.g. `from-secondary`). */
    fadeClassName?: string;
    /** Applied to the scrolling element. */
    className?: string;
};

// Full class strings so Tailwind can detect them at build time.
const FADE_BASE =
    "pointer-events-none absolute from-background to-transparent transition-opacity duration-200";

const FADE_CLASSES = {
    horizontal: {
        scroller: "flex overflow-x-auto",
        start: "inset-y-0 left-0 w-12 bg-gradient-to-r",
        end: "inset-y-0 right-0 w-12 bg-gradient-to-l",
    },
    vertical: {
        scroller: "flex flex-col overflow-y-auto",
        start: "inset-x-0 top-0 h-12 bg-gradient-to-b",
        end: "inset-x-0 bottom-0 h-12 bg-gradient-to-t",
    },
} as const;

export default function ScrollAreaEdgeFade({
    children,
    orientation = "horizontal",
    hideScrollbar = true,
    wrapperClassName,
    fadeClassName,
    className,
}: ScrollAreaEdgeFadeProps) {
    const { ref, start, end } = useScrollEdges<HTMLDivElement>(orientation);
    const styles = FADE_CLASSES[orientation];

    return (
        <div className={cn("relative", wrapperClassName)}>
            <div
                ref={ref}
                className={cn(
                    styles.scroller,
                    hideScrollbar &&
                        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                    className,
                )}
            >
                {children}
            </div>

            <div
                aria-hidden
                className={cn(
                    FADE_BASE,
                    styles.start,
                    start ? "opacity-100" : "opacity-0",
                    fadeClassName,
                )}
            />
            <div
                aria-hidden
                className={cn(
                    FADE_BASE,
                    styles.end,
                    end ? "opacity-100" : "opacity-0",
                    fadeClassName,
                )}
            />
        </div>
    );
}
