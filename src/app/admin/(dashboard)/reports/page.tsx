import AdminReportsPage from "@/features/admin/reports/pages/admin-reports-page";
import { AdminAccessDenied } from "@/features/admin";
import { requirePagePermission } from "@/features/auth/session";

export default async function ReportsPage() {
    const admin = await requirePagePermission("reports.view");
    if (!admin) return <AdminAccessDenied permission="reports.view" />;

    return <AdminReportsPage />;
}
