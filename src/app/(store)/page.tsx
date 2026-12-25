import { buildLocalBusinessJsonLd, hasConfiguredAddress } from "@/config/local-business";
import { createRouteMetadata } from "@/config/route-metadata";
import { SITE_URL } from "@/config/site-url";
import { STORE_INFO } from "@/config/store-info";
import HomePage from "@/features/home/pages/home-page";

export const metadata = createRouteMetadata(
    "Home",
    "Explore product categories and learn how to place an order.",
);

export default function StorefrontPage() {
    return (
        <>
            <HomePage />
            {hasConfiguredAddress() && (
                <script
                    type="application/ld+json"
                    // "<" is escaped so store text can never close the script tag.
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(
                            buildLocalBusinessJsonLd(STORE_INFO, SITE_URL),
                        ).replace(/</g, "\\u003c"),
                    }}
                />
            )}
        </>
    );
}
