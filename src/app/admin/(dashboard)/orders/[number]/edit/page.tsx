import OrderEditPage from "@/features/admin/orders/pages/order-edit-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Edit order",
    "Update items and customer details for a pending order.",
);

export default function EditOrderRoute() {
    return <OrderEditPage />;
}
