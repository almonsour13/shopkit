import { createRouteMetadata } from "@/config/route-metadata";
import SaleDetailsPage from "@/features/admin/sales/pages/sale-details-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Sale details",
    "Review a sale and its available actions.",
);

export default async function Page() {
    await requireAdminPage();

    return <SaleDetailsPage />;
}
