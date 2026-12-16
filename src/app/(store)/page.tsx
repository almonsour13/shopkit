import HomePage from "@/features/home/pages/home-page";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Home",
    "Explore product categories and learn how to place an order.",
);

export default function StorefrontPage() {
    return <HomePage />;
}
