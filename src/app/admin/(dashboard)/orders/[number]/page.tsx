import { createRouteMetadata } from "@/config/route-metadata";
import OrderDetailsPage from "@/features/admin/orders/pages/order-details-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Order details",
    "Review an order's items, status, and history.",
);

export default async function Page() {
    await requireAdminPage();

    return <OrderDetailsPage />;
}
