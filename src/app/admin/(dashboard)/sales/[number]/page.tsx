import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import SaleDetailsPage from "@/features/admin/sales/pages/sale-details-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Sale details",
    "Review a sale and its available actions.",
);

export default async function Page() {
    const admin = await requirePagePermission("sales.view");
    if (!admin) return <AdminAccessDenied permission="sales.view" />;

    return <SaleDetailsPage />;
}
