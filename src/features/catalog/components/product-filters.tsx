"use client";

import { SearchInput } from "@/shared/components/search-input";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";
import { ChevronDown, X } from "lucide-react";

export type ProductFiltersProps = {
    search: string;
    onSearchChange: (value: string) => void;
    category: string;
    onCategoryChange: (value: string) => void;
    categories?: { id: string; name: string; slug: string }[];
    onReset: () => void;
};

export default function ProductFilters({
    search,
    onSearchChange,
    category,
    onCategoryChange,
    categories,
    onReset,
}: ProductFiltersProps) {
    const selected = categories?.find((c) => c.slug === category);
    const hasFilters = Boolean(search || category);

    return (
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <SearchInput search={search} onSearchChange={onSearchChange} />
            <div className="flex items-center gap-2 hidden">
                <DropdownMenu>
                    <DropdownMenuTrigger
                        aria-label={`Category: ${selected?.name ?? "All categories"}`}
                        className={cn(
                            buttonVariants({
                                size: "xl",
                                variant: selected ? "default" : "outline",
                            }),
                            "min-w-0 flex-1 justify-between gap-2 px-4 md:min-w-48 md:flex-none",
                        )}
                    >
                        <span className="truncate">
                            {selected?.name ?? "All Categories"}
                        </span>
                        <ChevronDown className="size-4 shrink-0" aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="start"
                        className="max-h-72 overflow-y-auto"
                    >
                        <DropdownMenuRadioGroup
                            value={category}
                            onValueChange={onCategoryChange}
                        >
                            <DropdownMenuRadioItem
                                value=""
                                className="cursor-pointer"
                            >
                                All Categories
                            </DropdownMenuRadioItem>
                            {categories?.map((c) => (
                                <DropdownMenuRadioItem
                                    key={c.id}
                                    value={c.slug}
                                    className="cursor-pointer"
                                >
                                    {c.name}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                {hasFilters && (
                    <Button
                        type="button"
                        variant="ghost"
                        className="shrink-0 gap-1 text-muted-foreground hover:text-foreground"
                        onClick={onReset}
                    >
                        <X className="size-4" aria-hidden />
                        {COMMON_COPY.clearFilters}
                    </Button>
                )}
            </div>
        </div>
    );
}
