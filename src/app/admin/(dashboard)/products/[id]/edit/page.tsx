import { createRouteMetadata } from "@/config/route-metadata";
import ProductFormPage from "@/features/admin/product/pages/product-form-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Edit product",
    "Update product information and inventory settings.",
);

export default async function EditAdminProductRoute() {
    await requireAdminPage();

    return <ProductFormPage />;
}
