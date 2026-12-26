import { createRouteMetadata } from "@/config/route-metadata";
import OrderEditPage from "@/features/admin/orders/pages/order-edit-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Edit order",
    "Update items and customer details for a pending order.",
);

export default async function EditOrderRoute() {
    await requireAdminPage();

    return <OrderEditPage />;
}
