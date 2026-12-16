import SaleDetailsPage from "@/features/admin/sales/pages/sale-details-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Sale details",
    "Review a sale and its available actions.",
);

export default function Page() {
    return <SaleDetailsPage />;
}
