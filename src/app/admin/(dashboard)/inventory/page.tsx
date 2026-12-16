import AdminInventoryPage from "@/features/admin/inventory/pages/admin-inventory-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Inventory",
    "Review stock levels and products that need attention.",
);

export default function AdminInventoryRoute() {
    return <AdminInventoryPage />;
}
