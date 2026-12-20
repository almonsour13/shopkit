import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminUsersPage from "@/features/admin/users/pages/admin-users-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Users",
    "Manage admin accounts, roles, and sign-in access.",
);

export default async function AdminUsersRoute() {
    const admin = await requirePagePermission("users.view");
    if (!admin) return <AdminAccessDenied permission="users.view" />;

    return <AdminUsersPage currentUserId={admin.id} />;
}
