import { createRouteMetadata } from "@/config/route-metadata";
import OrdersPage from "@/features/admin/orders/pages/orders-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Orders",
    "Review and manage customer orders.",
);

export default async function Page() {
    await requireAdminPage();

    return <OrdersPage />;
}
