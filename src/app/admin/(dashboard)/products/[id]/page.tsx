import AdminProductDetailsPage from "@/features/admin/product/pages/admin-product-details-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Product details",
    "Review product information, stock, and sales.",
);

export default function AdminProductDetailsRoute() {
    return <AdminProductDetailsPage />;
}
