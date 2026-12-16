import SalesPage from "@/features/admin/sales/pages/sales-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Sales",
    "Review walk-in sales and sale records.",
);

export default function Page() {
    return <SalesPage />;
}
