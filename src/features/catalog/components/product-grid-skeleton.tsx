import { ProductGrid } from "@/shared/components/product-grid";
import { COMMON_COPY } from "@/shared/lib/copy";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-5";
const SKELETON_COUNT = 10;

export default function ProductGridSkeleton() {
    return (
        <ProductGrid className={GRID} ariaBusy>
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} aria-hidden className="flex flex-col gap-3">
                    <div className="aspect-square animate-pulse rounded-lg bg-muted" />
                    <div className="flex flex-col gap-2">
                        <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
                        <div className="h-4 w-4/5 animate-pulse rounded-md bg-muted" />
                        <div className="h-6 w-1/4 animate-pulse rounded-md bg-muted" />
                    </div>
                    <div className="h-12 animate-pulse rounded-md bg-muted" />
                </div>
            ))}
            <span className="sr-only">{COMMON_COPY.loadingProducts}</span>
        </ProductGrid>
    );
}
