import ProductCatalog from "@/features/catalog/components/product-catalog";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Products",
    "Browse available products and explore the catalog.",
);

export default function ProductListPage() {
    return <ProductCatalog />;
}
