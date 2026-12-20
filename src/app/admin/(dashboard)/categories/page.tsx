import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminCategoriesPage from "@/features/admin/category/pages/admin-categories-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Categories",
    "Manage product categories in the catalog.",
);

export default async function AdminCategoriesRoute() {
    const admin = await requirePagePermission("categories.view");
    if (!admin) return <AdminAccessDenied permission="categories.view" />;

    return <AdminCategoriesPage />;
}
