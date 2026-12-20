import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import ProductFormPage from "@/features/admin/product/pages/product-form-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Add product",
    "Create a product for the catalog.",
);

export default async function NewAdminProductRoute() {
    const admin = await requirePagePermission("products.manage");
    if (!admin) return <AdminAccessDenied permission="products.manage" />;

    return <ProductFormPage />;
}
