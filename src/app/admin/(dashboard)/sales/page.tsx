import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import SalesPage from "@/features/admin/sales/pages/sales-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Sales",
    "Review walk-in sales and sale records.",
);

export default async function Page() {
    const admin = await requirePagePermission("sales.view");
    if (!admin) return <AdminAccessDenied permission="sales.view" />;

    return <SalesPage />;
}
