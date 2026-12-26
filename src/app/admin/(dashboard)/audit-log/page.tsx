import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAuditLogPage } from "@/features/admin/audit-log";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Audit log",
    "Review who changed users, orders, stock, and catalog settings.",
);

export default async function AdminAuditLogRoute() {
    await requireAdminPage();

    return <AdminAuditLogPage />;
}
