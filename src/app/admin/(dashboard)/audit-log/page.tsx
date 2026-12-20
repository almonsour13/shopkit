import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import { AdminAuditLogPage } from "@/features/admin/audit-log";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Audit log",
    "Review who changed users, roles, orders, stock, and catalog settings.",
);

export default async function AdminAuditLogRoute() {
    const admin = await requirePagePermission("audit.view");
    if (!admin) return <AdminAccessDenied permission="audit.view" />;

    return <AdminAuditLogPage />;
}
