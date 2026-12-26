import { createRouteMetadata } from "@/config/route-metadata";
import AdminDashboardPage from "@/features/admin/dashboard/pages/admin-dashboard-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Dashboard",
    "Review store activity and key business metrics.",
);

export default async function AdminDashboardRoute() {
    await requireAdminPage();

    return <AdminDashboardPage />;
}
