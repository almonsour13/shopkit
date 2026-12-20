import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminRolesPage from "@/features/admin/roles/pages/admin-roles-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Roles",
    "Manage roles and the permissions they grant.",
);

export default async function AdminRolesRoute() {
    const admin = await requirePagePermission("roles.view");
    if (!admin) return <AdminAccessDenied permission="roles.view" />;

    return <AdminRolesPage />;
}
