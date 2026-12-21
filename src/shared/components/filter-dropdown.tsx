"use client";

import { buttonVariants } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import { ChevronDown } from "lucide-react";

export type FilterItem<T extends string = string> = {
    value: T;
    label: string;
};

type FilterDropdownProps<T extends string> = {
    /** Spoken name of the filter, for example "Filter by role". */
    label: string;
    value: T;
    /** The first item is the "no filter" choice (All ...). */
    items: readonly FilterItem<T>[];
    onChange: (value: T) => void;
    align?: "start" | "end";
    className?: string;
};

// One filter dropdown for every admin list (users, audit log, products). The
// users and audit log versions put a <Button> inside the menu trigger, which is
// already a <button>: invalid HTML that confuses keyboards and screen readers.
// The trigger is styled directly here, and it turns solid while a filter is on.
export function FilterDropdown<T extends string>({
    label,
    value,
    items,
    onChange,
    align = "start",
    className,
}: FilterDropdownProps<T>) {
    const selected = items.find((item) => item.value === value);
    const filtered = value !== items[0]?.value;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`${label}: ${selected?.label ?? value}`}
                className={cn(
                    buttonVariants({
                        size: "xl",
                        variant: filtered ? "default" : "outline",
                    }),
                    "w-full justify-between gap-2 px-4 sm:w-auto sm:min-w-36",
                    className,
                )}
            >
                <span className="truncate">{selected?.label ?? label}</span>
                <ChevronDown className="size-4 shrink-0" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align} className="min-w-40">
                <DropdownMenuRadioGroup
                    value={value}
                    onValueChange={(next) => onChange(next as T)}
                >
                    {items.map((item) => (
                        <DropdownMenuRadioItem
                            key={item.value}
                            value={item.value}
                        >
                            {item.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
