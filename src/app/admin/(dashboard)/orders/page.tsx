import OrdersPage from "@/features/admin/orders/pages/orders-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Orders",
    "Review and manage customer orders.",
);

export default function Page() {
    return <OrdersPage />;
}
