import AdminDashboardPage from "@/features/admin/dashboard/pages/admin-dashboard-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Dashboard",
    "Review store activity and key business metrics.",
);

export default function AdminDashboardRoute() {
    return <AdminDashboardPage />;
}
