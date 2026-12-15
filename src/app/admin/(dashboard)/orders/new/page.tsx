import NewOrderPage from "@/features/admin/orders/pages/new-order-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "New order",
    robots: { index: false, follow: false },
};

export default function Page() {
    return <NewOrderPage />;
}
