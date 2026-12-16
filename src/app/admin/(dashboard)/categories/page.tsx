import AdminCategoriesPage from "@/features/admin/category/pages/admin-categories-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Categories",
    "Manage product categories in the catalog.",
);

export default function AdminCategoriesRoute() {
    return <AdminCategoriesPage />;
}
