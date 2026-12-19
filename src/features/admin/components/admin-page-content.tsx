"use client";

import { cn } from "@/shared/lib/utils";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { usePathname } from "next/navigation";
import { type ComponentProps } from "react";

const ADMIN_PAGE_DESCRIPTIONS: Record<string, string> = {
    "/admin":
        "View sales performance, recent orders, and inventory activity at a glance.",
    "/admin/products":
        "Manage your product catalog, pricing, visibility, and stock details.",
    "/admin/categories":
        "Organize products into clear groups and jump straight to the products in each category.",
    "/admin/products/new":
        "Create a product and set its details, pricing, images, and inventory.",
    "/admin/orders":
        "Review and manage customer orders across their current statuses.",
    "/admin/pos":
        "Ring up an in-store sale by selecting products, entering customer details, and taking payment.",
    "/admin/sales": "Review completed sales and the revenue they generated.",
    "/admin/inventory":
        "Monitor stock levels and review recent inventory activity.",
    "/admin/inventory/movements":
        "Review stock additions, deductions, and adjustments across products.",
    "/admin/account": "Manage your admin profile and password settings.",
};

function getAdminPageDescription(pathname: string) {
    const normalizedPath = pathname.replace(/\/$/, "") || "/";
    const exactDescription = ADMIN_PAGE_DESCRIPTIONS[normalizedPath];

    if (exactDescription) return exactDescription;
    if (/^\/admin\/products\/[^/]+\/edit$/.test(normalizedPath)) {
        return "Update product details, pricing, images, and inventory settings.";
    }
    if (/^\/admin\/products\/[^/]+$/.test(normalizedPath)) {
        return "Review product information, pricing, and inventory details.";
    }
    if (/^\/admin\/orders\/[^/]+\/edit$/.test(normalizedPath)) {
        return "Update items, customer details, and notes for a pending order.";
    }
    if (/^\/admin\/orders\/[^/]+$/.test(normalizedPath)) {
        return "Review order items, customer details, payment status, and fulfillment information.";
    }
    if (/^\/admin\/sales\/[^/]+$/.test(normalizedPath)) {
        return "Review the items, totals, and payment details for this sale.";
    }

    return undefined;
}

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
    const pathname = usePathname();
    const description = getAdminPageDescription(pathname);

    // Keep the right desktop edge square against the sidebar.
    return (
        <ScrollAreaPrimitive.Root
            className={cn(
                "relative min-h-0 flex-1 overflow-hidden bg-background",
                className,
            )}
            {...props}
        >
            <ScrollAreaPrimitive.Viewport className="size-full rounded-[inherit]">
                {/* !min-w-0 overrides Base UI's min-width: fit-content, which
                    would otherwise stretch the panel to the width of wide tables. */}
                <ScrollAreaPrimitive.Content
                    className={cn(
                        "mx-auto flex min-h-full w-full max-w-9xl !min-w-0 flex-col gap-4 px-4 py-8",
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
