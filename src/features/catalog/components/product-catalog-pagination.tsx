import { Button } from "@/shared/components/ui/button";
import type { PageMeta } from "@/shared/types/pagination";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ProductCatalogPaginationProps = {
    meta: PageMeta;
    page: number;
    isFetching: boolean;
    onPageChange: (page: number) => void;
};

export default function ProductCatalogPagination({
    meta,
    page,
    isFetching,
    onPageChange,
}: ProductCatalogPaginationProps) {
    const goToPage = (next: number) => {
        onPageChange(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    if (meta.totalPages <= 1) return null;

    return (
        <nav
            aria-label="Pagination"
            className="flex w-full items-center justify-between gap-4"
        >
            <Button
                type="button"
                variant="outline"
                size="xl"
                disabled={page <= 1 || isFetching}
                onClick={() => goToPage(page - 1)}
            >
                <ChevronLeft className="size-4" aria-hidden />
                <span className="hidden sm:inline">Previous</span>
                <span className="sr-only sm:hidden">Previous</span>
            </Button>
            <span className="text-sm tabular-nums text-muted-foreground">
                Page{" "}
                <span className="font-semibold text-foreground">
                    {meta.page}
                </span>{" "}
                of {meta.totalPages}
            </span>
            <Button
                type="button"
                variant="outline"
                size="xl"
                disabled={page >= meta.totalPages || isFetching}
                onClick={() => goToPage(page + 1)}
            >
                <span className="hidden sm:inline">Next</span>
                <span className="sr-only sm:hidden">Next</span>
                <ChevronRight className="size-4" aria-hidden />
            </Button>
        </nav>
    );
}
