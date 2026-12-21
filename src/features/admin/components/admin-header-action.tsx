"use client";

import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Plus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

type AdminHeaderActionProps = {
    /** Shown beside the icon from small screens up; always the accessible name. */
    label: string;
    icon?: LucideIcon;
    /** With href it is a link (New sale); without it, a button (Add user). */
    href?: string;
    className?: string;
} & Omit<ComponentProps<"button">, "children" | "className">;

// The main "add / new" button at the right of an admin page header. Users,
// Roles, Categories, Orders and Sales each wrote this out by hand, and Products
// put it in a different place on phones and computers. One component keeps
// the size, spacing, icon and phone behaviour the same everywhere. It forwards
// extra props so it can be the trigger of a dialog.
export default function AdminHeaderAction({
    label,
    icon: Icon = Plus,
    href,
    className,
    ...props
}: AdminHeaderActionProps) {
    const content = (
        <>
            <span className="hidden sm:block">{label}</span>
            <Icon className="size-5" aria-hidden />
        </>
    );
    const classes = cn("ml-auto shrink-0", className);

    if (href) {
        return (
            <Link
                href={href}
                aria-label={label}
                className={cn(buttonVariants({ size: "xl" }), classes)}
            >
                {content}
            </Link>
        );
    }

    return (
        <Button
            type="button"
            size="xl"
            aria-label={label}
            className={classes}
            {...props}
        >
            {content}
        </Button>
    );
}
