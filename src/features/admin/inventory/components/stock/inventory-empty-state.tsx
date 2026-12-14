import { Button } from "@/shared/components/ui/button";
import type { InventoryFilter } from "../../hooks/use-admin-inventory";

const EMPTY_TEXT: Record<InventoryFilter, string> = {
    attention: "No products need stock attention.",
    out: "Nothing is out of stock.",
    low: "Nothing is running low.",
    all: "No products yet.",
};

export default function InventoryEmptyState({
    search,
    filter,
    hasFilters,
    onClear,
}: {
    search: string;
    filter: InventoryFilter;
    hasFilters: boolean;
    onClear: () => void;
}) {
    return (
        <div className="rounded-lg border border-dashed px-6 py-16 text-center">
            <p className="font-medium">
                {search ? `No products match "${search}"` : EMPTY_TEXT[filter]}
            </p>
            {hasFilters && (
                <Button variant="link" onClick={onClear}>
                    Clear filters
                </Button>
            )}
        </div>
    );
}
