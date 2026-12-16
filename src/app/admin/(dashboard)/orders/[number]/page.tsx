import OrderDetailsPage from "@/features/admin/orders/pages/order-details-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Order details",
    "Review an order's items, status, and history.",
);

export default function Page() {
    return <OrderDetailsPage />;
}
