import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import OrdersPage from "@/features/admin/orders/pages/orders-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Orders",
    "Review and manage customer orders.",
);

export default async function Page() {
    const admin = await requirePagePermission("orders.view");
    if (!admin) return <AdminAccessDenied permission="orders.view" />;

    return <OrdersPage />;
}
