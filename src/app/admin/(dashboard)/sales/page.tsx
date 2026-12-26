import { createRouteMetadata } from "@/config/route-metadata";
import SalesPage from "@/features/admin/sales/pages/sales-page";
import { requireAdminPage } from "@/features/auth/session";

export const metadata = createRouteMetadata(
    "Sales",
    "Review walk-in sales and sale records.",
);

export default async function Page() {
    await requireAdminPage();

    return <SalesPage />;
}
