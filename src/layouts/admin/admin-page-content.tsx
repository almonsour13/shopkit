"use client";

import { cn } from "@/shared/lib/utils";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { type ComponentProps } from "react";

type AdminPageContentProps = ComponentProps<"div"> & {
    /** Applied to the element wrapping the children (padding, gap, layout). */
    contentClassName?: string;
};

export default function AdminPageContent({
    className,
    contentClassName,
    children,
    ...props
}: AdminPageContentProps) {
    return (
        // className styles the panel itself; contentClassName styles the inside.
        <ScrollAreaPrimitive.Root
            className={cn(
                "relative min-h-0 flex-1 overflow-hidden rounded-t-xl md:rounded-tl-xl  md:rounded-tr-none bg-background border",
                className,
            )}
            {...props}
        >
            <ScrollAreaPrimitive.Viewport className="size-full rounded-[inherit]">
                {/* !min-w-0 overrides Base UI's min-width: fit-content, which
                    would otherwise stretch the panel to the width of wide tables. */}
                <ScrollAreaPrimitive.Content
                    className={cn(
                        "flex min-h-full !min-w-0 flex-col gap-4 p-4 py-8a",
                        contentClassName,
                    )}
                >
                    {children}
                </ScrollAreaPrimitive.Content>
            </ScrollAreaPrimitive.Viewport>

            <ScrollAreaPrimitive.Scrollbar
                orientation="vertical"
                className="z-20 flex h-full w-2.5 touch-none select-none border-l border-l-transparent p-px opacity-0 transition-opacity duration-200 data-[hovering]:opacity-100 data-[scrolling]:opacity-100"
            >
                <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border" />
            </ScrollAreaPrimitive.Scrollbar>
        </ScrollAreaPrimitive.Root>
    );
}
