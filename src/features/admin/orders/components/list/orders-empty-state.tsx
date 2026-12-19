import Link from "next/link";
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
    return (
        <EmptyState
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : (
                    <Link
                        href="/admin/pos"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Record an in-store sale
                    </Link>
                )
            }
        >
            <p>
                {hasFilters
                    ? search
                        ? `No orders match "${search}"`
                        : "No orders match your filters"
                    : COMMON_COPY.noOrdersYet}
            </p>
            {!hasFilters && (
                <p className="text-sm text-muted-foreground">
                    Orders sent from your online store will appear here.
                </p>
            )}
        </EmptyState>
    );
}
