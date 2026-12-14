"use client";

import { useScrollEdges } from "@/shared/hooks/use-scroll-edges";
import { cn } from "@/shared/lib/utils";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { type ReactNode } from "react";

type ScrollAreaEdgeFadeProps = {
    children: ReactNode;
    orientation?: "horizontal" | "vertical";
    /** Applied to the Root (use it for height, flex-1, min-w-0, etc.). */
    wrapperClassName?: string;
    /** Applied to both fade overlays (e.g. `from-secondary`). */
    fadeClassName?: string;
    /** Applied to the viewport (the scrolling element). max-h-* goes here. */
    className?: string;
    contentClassName?: string;
};

// Full class strings so Tailwind can detect them at build time.
const FADE_BASE =
    "pointer-events-none absolute z-10 from-background to-transparent transition-opacity duration-200";

const STYLES = {
    horizontal: {
        content: "flex",
        start: "inset-y-0 left-0 w-12 bg-gradient-to-r",
        end: "inset-y-0 right-0 w-12 bg-gradient-to-l",
        bar: "h-2.5 flex-col border-t border-t-transparent",
    },
    vertical: {
        content: "flex flex-col",
        start: "inset-x-0 top-0 h-12 bg-gradient-to-b",
        end: "inset-x-0 bottom-0 h-12 bg-gradient-to-t",
        bar: "h-full w-2.5 border-l border-l-transparent",
    },
} as const;

export default function ScrollAreaEdgeFade({
    children,
    orientation = "horizontal",
    wrapperClassName,
    fadeClassName,
    className,
    contentClassName, // new
}: ScrollAreaEdgeFadeProps) {
    // The ref goes on the Viewport, which is the element that actually scrolls.
    const { ref, start, end } = useScrollEdges<HTMLDivElement>(orientation);
    const styles = STYLES[orientation];

    return (
        <ScrollAreaPrimitive.Root
            className={cn("relative overflow-hidden", wrapperClassName)}
        >
            <ScrollAreaPrimitive.Viewport
                ref={ref}
                className={cn("size-full rounded-[inherit]", className)}
            >
                <ScrollAreaPrimitive.Content
                    className={cn(styles.content, contentClassName)}
                >
                    {children}
                </ScrollAreaPrimitive.Content>
            </ScrollAreaPrimitive.Viewport>

            {/* Fades come before the scrollbar so the bar paints on top. */}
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

            <ScrollAreaPrimitive.Scrollbar
                orientation={orientation}
                className={cn(
                    "z-20 flex touch-none select-none p-px opacity-0 transition-opacity duration-200",
                    "data-[hovering]:opacity-100 data-[scrolling]:opacity-100",
                    styles.bar,
                )}
            >
                <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border" />
            </ScrollAreaPrimitive.Scrollbar>
        </ScrollAreaPrimitive.Root>
    );
}
