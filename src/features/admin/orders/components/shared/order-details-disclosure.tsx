"use client";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { ChevronDown, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";

type OrderDetailsDisclosureProps = {
    id: string;
    label: string;
    summary?: string;
    hint?: string;
    defaultOpen?: boolean;
    className?: string;
    children: ReactNode;
};

// Collapsible customer/note section shared by the POS cart and the edit panel.
// The fields only mount while open; the values live in the parent form state.
export default function OrderDetailsDisclosure({
    id,
    label,
    summary,
    hint,
    defaultOpen = false,
    className,
    children,
}: OrderDetailsDisclosureProps) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className={cn("border-t", className)}>
            <Button
                type="button"
                variant="ghost"
                size="default"
                className="mx-2 my-1.5 w-[calc(100%-1rem)] justify-between px-2"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen((value) => !value)}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <UserRound aria-hidden />
                    <span className="truncate">{label}</span>
                    {summary && (
                        <span className="truncate font-normal text-muted-foreground">
                            {summary}
                        </span>
                    )}
                    {hint && (
                        <span className="shrink-0 font-normal text-muted-foreground">
                            {hint}
                        </span>
                    )}
                </span>
                <ChevronDown
                    aria-hidden
                    className={cn(
                        "transition-transform",
                        open && "rotate-180",
                    )}
                />
            </Button>
            {open && (
                <div id={id} className="px-4 pb-4 pt-1">
                    {children}
                </div>
            )}
        </div>
    );
}
