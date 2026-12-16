import Link from "next/link";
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
    return (
        <EmptyState
            className="rounded-lg border border-dashed px-6 py-16 text-foreground"
            action={
                hasFilters ? (
                    <Button variant="link" onClick={onClear}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : filter === "all" ? (
                    <Link
                        href="/admin/products/new"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Add product
                    </Link>
                ) : null
            }
        >
            <p className="font-medium">
                {search ? `No products match "${search}"` : EMPTY_TEXT[filter]}
            </p>
        </EmptyState>
    );
}
