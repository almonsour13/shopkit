"use client";

import Link from "next/link";
import { useHasPermission } from "@/features/auth";
import { EmptyState } from "@/shared/components/empty-state";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";

type OrdersEmptyStateProps = {
    search: string;
    hasFilters: boolean;
    onClear: () => void;
};

export default function OrdersEmptyState({
    search,
    hasFilters,
    onClear,
}: OrdersEmptyStateProps) {
    const canUsePos = useHasPermission("pos.use");

    return (
        <EmptyState
            title={
                hasFilters
                    ? search
                        ? `No orders match "${search}"`
                        : "No orders match your filters"
                    : COMMON_COPY.noOrdersYet
            }
            description={
                !hasFilters
                    ? "Orders sent from your online store will appear here."
                    : undefined
            }
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : canUsePos ? (
                    <Link
                        href="/admin/pos"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Record an in-store sale
                    </Link>
                ) : undefined
            }
        />
    );
}
