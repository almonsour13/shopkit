import { createRouteMetadata } from "@/config/route-metadata";
import AdminCategoriesPage from "@/features/admin/category/pages/admin-categories-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Categories",
    "Manage product categories in the catalog.",
);

export default async function AdminCategoriesRoute() {
    await requireAdminPage();

    return <AdminCategoriesPage />;
}
