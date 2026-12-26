import { createRouteMetadata } from "@/config/route-metadata";
import ProductFormPage from "@/features/admin/product/pages/product-form-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Add product",
    "Create a product for the catalog.",
);

export default async function NewAdminProductRoute() {
    await requireAdminPage();

    return <ProductFormPage />;
}
