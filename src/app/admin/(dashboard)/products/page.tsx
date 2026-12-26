import { createRouteMetadata } from "@/config/route-metadata";
import AdminProductsPage from "@/features/admin/product/pages/admin-products-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Products",
    "Manage products in the catalog.",
);

export default async function AdminProductsRoute() {
    await requireAdminPage();

    return <AdminProductsPage />;
}
