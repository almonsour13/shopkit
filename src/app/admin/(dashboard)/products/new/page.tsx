import ProductFormPage from "@/features/admin/product/pages/product-form-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Add product",
    "Create a product for the catalog.",
);

export default function NewAdminProductRoute() {
    return <ProductFormPage />;
}
