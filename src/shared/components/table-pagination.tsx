import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

type TablePaginationProps = {
    page: number;
    totalPages: number;
    isFetching: boolean;
    onPageChange: (page: number) => void;
    total?: number;
    itemLabel?: string;
    className?: string;
};

// Usage: <TablePagination page={page} totalPages={pages} onPageChange={setPage} />
export function TablePagination({
    page,
    totalPages,
    isFetching,
    onPageChange,
    total,
    itemLabel = "items",
    className,
}: TablePaginationProps) {
    const pageCount = Math.max(1, totalPages);

    return (
        <div
            className={cn(
                "flex flex-wrap items-center justify-between gap-2",
                className,
            )}
        >
            <span className="text-sm tabular-nums text-muted-foreground">
                Page {page} of {pageCount}
                {total !== undefined && ` · ${total} ${itemLabel}`}
            </span>
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    disabled={page <= 1 || isFetching}
                    onClick={() => onPageChange(page - 1)}
                    aria-label="Previous page"
                >
                    <ChevronLeft className="size-4" aria-hidden />
                    Prev
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    disabled={page >= pageCount || isFetching}
                    onClick={() => onPageChange(page + 1)}
                    aria-label="Next page"
                >
                    Next
                    <ChevronRight className="size-4" aria-hidden />
                </Button>
            </div>
        </div>
    );
}
