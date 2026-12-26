import { createRouteMetadata } from "@/config/route-metadata";
import AdminUsersPage from "@/features/admin/users/pages/admin-users-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Users",
    "Manage admin accounts and sign-in access.",
);

export default async function AdminUsersRoute() {
    const admin = await requireAdminPage();

    return <AdminUsersPage currentUserId={admin.id} />;
}
