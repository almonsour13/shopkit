import ProductDetailPage from "@/features/catalog/pages/product-detail-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Product details",
    "View product information and current availability.",
);

export const instant = false;

export default function ProductPage() {
    return <ProductDetailPage />;
}
