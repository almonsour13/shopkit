import { createRouteMetadata } from "@/config/route-metadata";
import AdminProductDetailsPage from "@/features/admin/product/pages/admin-product-details-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Product details",
    "Review product information, stock, and sales.",
);

export default async function AdminProductDetailsRoute() {
    await requireAdminPage();

    return <AdminProductDetailsPage />;
}
