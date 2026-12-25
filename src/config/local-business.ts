import { DAY_NAMES, type STORE_INFO } from "@/config/store-info";

type StoreDetails = Pick<
    typeof STORE_INFO,
    "name" | "description" | "phone" | "address" | "facebookUrl" | "mapUrl" | "hours"
>;

/**
 * The shop's details in the format Google reads for local search results and
 * maps (schema.org "Store"). Built only from what the owner already entered in
 * the store settings, so there is nothing new to maintain.
 */
export function buildLocalBusinessJsonLd(store: StoreDetails, siteUrl: string) {
    const openingHoursSpecification = store.hours.flatMap((hours, day) =>
        hours
            ? [
                  {
                      "@type": "OpeningHoursSpecification",
                      dayOfWeek: DAY_NAMES[day],
                      opens: hours.open,
                      closes: hours.close,
                  },
              ]
            : [],
    );

    return {
        "@context": "https://schema.org",
        "@type": "Store",
        name: store.name,
        description: store.description,
        url: siteUrl,
        address: {
            "@type": "PostalAddress",
            streetAddress: [store.address.line1, store.address.line2]
                .filter(Boolean)
                .join(", "),
        },
        ...(store.phone ? { telephone: store.phone } : {}),
        ...(store.mapUrl ? { hasMap: store.mapUrl } : {}),
        ...(store.facebookUrl ? { sameAs: [store.facebookUrl] } : {}),
        ...(openingHoursSpecification.length > 0
            ? { openingHoursSpecification }
            : {}),
    };
}

/**
 * The built-in address is only a placeholder. Publishing it to Google would
 * list a made-up location, so this stays off until the owner sets a real one.
 */
export const hasConfiguredAddress = () =>
    Boolean(process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1?.trim());
