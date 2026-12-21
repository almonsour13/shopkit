"use client";

import {
    PRODUCT_SORT_OPTIONS,
    parseProductSort,
    type ProductSort,
} from "@/features/catalog/constants";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { ArrowDownUp, ChevronDown } from "lucide-react";

type ProductSortSelectProps = {
    value: ProductSort;
    onChange: (value: ProductSort) => void;
};

const ITEMS = PRODUCT_SORT_OPTIONS.map(({ value, label }) => ({
    value,
    label,
}));

export default function ProductSortSelect({
    value,
    onChange,
}: ProductSortSelectProps) {
    const selectedLabel =
        ITEMS.find((item) => item.value === value)?.label ?? "Newest";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        type="button"
                        variant="outline"
                        className="h-11 w-full justify-between gap-2 md:w-48"
                        aria-label={`Sort products: ${selectedLabel}`}
                    />
                }
            >
                <span className="flex min-w-0 items-center gap-2">
                    <ArrowDownUp
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                    />
                    <span className="truncate">{selectedLabel}</span>
                </span>
                <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuRadioGroup
                    value={value}
                    onValueChange={(next) => onChange(parseProductSort(next))}
                >
                    {ITEMS.map((item) => (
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
