import ProductFormPage from "@/features/admin/product/pages/product-form-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Edit product",
    "Update product information and inventory settings.",
);

export default function EditAdminProductRoute() {
    return <ProductFormPage />;
}
