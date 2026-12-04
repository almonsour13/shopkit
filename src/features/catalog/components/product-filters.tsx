"use client";

import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { ChevronDown, Search, X } from "lucide-react";

type Props = {
    search: string;
    onSearchChange: (value: string) => void;
    category: string;
    onCategoryChange: (value: string) => void;
    categories?: { id: string; name: string; slug: string }[];
    onReset: () => void;
};

export function ProductFilters({
    search,
    onSearchChange,
    category,
    onCategoryChange,
    categories,
    onReset,
}: Props) {
    const selected = categories?.find((c) => c.slug === category);
    const hasFilters = Boolean(search || category);

    return (
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <Card className="h-10 flex-row items-center gap-2 px-3 py-0 focus-within:ring-2 focus-within:ring-ring md:w-80 md:shrink-0">
                <Search
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-hidden
                />
                <Input
                    type="search"
                    aria-label="Search products"
                    className="border-none bg-transparent p-0 shadow-none outline-none ring-0 focus-visible:ring-0"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
            </Card>
            <div className="flex items-center gap-2">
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
                        Clear filters
                    </Button>
                )}
            </div>
        </div>
    );
}
