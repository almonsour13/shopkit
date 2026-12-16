import AdminStockMovementsPage from "@/features/admin/inventory/pages/admin-stock-movements-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Stock movements",
    "Review changes to product stock.",
);

export default function Page() {
    return <AdminStockMovementsPage />;
}
