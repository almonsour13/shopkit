import { createRouteMetadata } from "@/config/route-metadata";
import { AdminAccessDenied } from "@/features/admin";
import OrderEditPage from "@/features/admin/orders/pages/order-edit-page";
import { requirePagePermission } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Edit order",
    "Update items and customer details for a pending order.",
);

export default async function EditOrderRoute() {
    const admin = await requirePagePermission("orders.manage");
    if (!admin) return <AdminAccessDenied permission="orders.manage" />;

    return <OrderEditPage />;
}
