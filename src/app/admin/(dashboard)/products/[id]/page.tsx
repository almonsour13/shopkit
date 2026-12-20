import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminProductDetailsPage from "@/features/admin/product/pages/admin-product-details-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Product details",
    "Review product information, stock, and sales.",
);

export default async function AdminProductDetailsRoute() {
    const admin = await requirePagePermission("products.view");
    if (!admin) return <AdminAccessDenied permission="products.view" />;

    return <AdminProductDetailsPage />;
}
