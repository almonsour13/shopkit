import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminProductsPage from "@/features/admin/product/pages/admin-products-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Products",
    "Manage products in the catalog.",
);

export default async function AdminProductsRoute() {
    const admin = await requirePagePermission("products.view");
    if (!admin) return <AdminAccessDenied permission="products.view" />;

    return <AdminProductsPage />;
}
