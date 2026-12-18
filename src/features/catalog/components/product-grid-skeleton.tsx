import ProductTileSkeleton from "@/features/catalog/components/product-tile-skeleton";
import { CATALOG_GRID } from "@/features/catalog/constants";
import { ProductGrid } from "@/shared/components/product-grid";
import { COMMON_COPY } from "@/shared/lib/copy";

const SKELETON_COUNT = 10;

export default function ProductGridSkeleton() {
    return (
        <ProductGrid className={CATALOG_GRID} ariaBusy>
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <ProductTileSkeleton key={i} />
            ))}
            <span className="sr-only">{COMMON_COPY.loadingProducts}</span>
        </ProductGrid>
    );
}
