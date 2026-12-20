import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import OrderDetailsPage from "@/features/admin/orders/pages/order-details-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Order details",
    "Review an order's items, status, and history.",
);

export default async function Page() {
    const admin = await requirePagePermission("orders.view");
    if (!admin) return <AdminAccessDenied permission="orders.view" />;

    return <OrderDetailsPage />;
}
