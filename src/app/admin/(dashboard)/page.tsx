import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import AdminDashboardPage from "@/features/admin/dashboard/pages/admin-dashboard-page";
import { getCurrentAdmin } from "@/features/auth/session";
import { getFirstAccessibleAdminHref } from "@/shared/lib/admin-navigation";
import { hasPermission } from "@/shared/lib/permissions";
import { redirect } from "next/navigation";

export const metadata = createRouteMetadata(
    "Dashboard",
    "Review store activity and key business metrics.",
);

export default async function AdminDashboardRoute() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    if (!hasPermission(admin.permissions, "dashboard.view")) {
        // Send them to the first section their role can open instead of a dead end.
        const firstHref = getFirstAccessibleAdminHref(admin.permissions);
        if (firstHref !== "/admin") redirect(firstHref);
        return <AdminAccessDenied permission="dashboard.view" />;
    }

    return <AdminDashboardPage />;
}
