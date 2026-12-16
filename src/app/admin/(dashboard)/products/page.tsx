import AdminProductsPage from "@/features/admin/product/pages/admin-products-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Products",
    "Manage products in the catalog.",
);

export default function AdminProductsRoute() {
    return <AdminProductsPage />;
}
