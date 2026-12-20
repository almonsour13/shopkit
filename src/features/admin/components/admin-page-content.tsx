"use client";

import { getAdminPageDescription } from "@/shared/lib/admin-navigation";
import { cn } from "@/shared/lib/utils";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { usePathname } from "next/navigation";
import { type ComponentProps } from "react";

type AdminPageContentProps = ComponentProps<"div"> & {
    /** Applied to the element wrapping the children (padding, gap, layout). */
    contentClassName?: string;
    /** Hides the route description, e.g. on an access-denied screen. */
    showDescription?: boolean;
};

export default function AdminPageContent({
    className,
    contentClassName,
    showDescription = true,
    children,
    ...props
}: AdminPageContentProps) {
    const pathname = usePathname();
    const description = showDescription
        ? getAdminPageDescription(pathname)
        : undefined;

    // Keep the right desktop edge square against the sidebar.
    return (
        <ScrollAreaPrimitive.Root
            className={cn("relative min-h-0 flex-1 overflow-hidden", className)}
            {...props}
        >
            <ScrollAreaPrimitive.Viewport className="size-full rounded-[inherit]">
                {/* !min-w-0 overrides Base UI's min-width: fit-content, which
                    would otherwise stretch the panel to the width of wide tables. */}
                <ScrollAreaPrimitive.Content
                    className={cn(
                        "mx-auto flex min-h-full w-full max-w-9xl !min-w-0 flex-col gap-4 px-2 py-4 sm:px-4 sm:py-8",
                        contentClassName,
                    )}
                >
                    {description && (
                        <p className="col-span-full text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </p>
                    )}
                    {children}
                </ScrollAreaPrimitive.Content>
            </ScrollAreaPrimitive.Viewport>

            <ScrollAreaPrimitive.Scrollbar
                orientation="vertical"
                className="z-20 flex h-full w-2 touch-none select-none border-l border-l-transparent p-px opacity-0 transition-opacity duration-200 data-[hovering]:opacity-100 data-[scrolling]:opacity-100"
            >
                <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border" />
            </ScrollAreaPrimitive.Scrollbar>
        </ScrollAreaPrimitive.Root>
    );
}
