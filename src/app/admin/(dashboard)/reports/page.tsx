import AdminReportsPage from "@/features/admin/reports/pages/admin-reports-page";
import { requireAdminPage } from "@/features/auth/session";

export default async function ReportsPage() {
    await requireAdminPage();

    return <AdminReportsPage />;
}
