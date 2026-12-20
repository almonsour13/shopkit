"use client";

import Link from "next/link";
import { useHasPermission } from "@/features/auth";
import { EmptyState } from "@/shared/components/empty-state";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import type { InventoryFilter } from "@/features/admin/inventory/types";
import { COMMON_COPY } from "@/shared/lib/copy";

const EMPTY_TEXT: Record<InventoryFilter, string> = {
    attention: "No products need stock attention.",
    out: "No products are out of stock.",
    low: "No products are running low.",
    all: COMMON_COPY.noProductsYet,
};

type InventoryEmptyStateProps = {
    search: string;
    filter: InventoryFilter;
    hasFilters: boolean;
    onClear: () => void;
};

export default function InventoryEmptyState({
    search,
    filter,
    hasFilters,
    onClear,
}: InventoryEmptyStateProps) {
    const canManageProducts = useHasPermission("products.manage");

    return (
        <EmptyState
            title={search ? `No products match "${search}"` : EMPTY_TEXT[filter]}
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : filter === "all" && canManageProducts ? (
                    <Link
                        href="/admin/products/new"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Add product
                    </Link>
                ) : null
            }
        />
    );
}
