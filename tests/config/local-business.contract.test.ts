import { afterEach, describe, expect, it } from "vitest";
import {
    buildLocalBusinessJsonLd,
    hasConfiguredAddress,
} from "@/config/local-business";

const store: Parameters<typeof buildLocalBusinessJsonLd>[0] = {
    name: "A&J Fishing",
    description: "Quality fishing gear.",
    phone: "+63 912 345 6789",
    address: { line1: "24 Market Street", line2: "Davao City 8000, Philippines" },
    facebookUrl: "https://www.facebook.com/ajfishing",
    mapUrl: "https://maps.example/ajfishing",
    // Sunday closed, Monday to Friday 08:00-18:00, Saturday 08:00-17:00
    hours: [
        null,
        ...Array.from({ length: 5 }, () => ({ open: "08:00", close: "18:00" })),
        { open: "08:00", close: "17:00" },
    ],
};

describe("buildLocalBusinessJsonLd", () => {
    const data = buildLocalBusinessJsonLd(store, "https://ajfishing.example");

    it("describes the shop as a schema.org Store", () => {
        expect(data).toMatchObject({
            "@context": "https://schema.org",
            "@type": "Store",
            name: "A&J Fishing",
            url: "https://ajfishing.example",
            telephone: "+63 912 345 6789",
            hasMap: "https://maps.example/ajfishing",
            sameAs: ["https://www.facebook.com/ajfishing"],
        });
        expect(data.address).toEqual({
            "@type": "PostalAddress",
            streetAddress: "24 Market Street, Davao City 8000, Philippines",
        });
    });

    it("lists opening hours for open days and skips closed ones", () => {
        const days = data.openingHoursSpecification?.map((entry) => entry.dayOfWeek);

        expect(days).toEqual([
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
        ]);
        expect(data.openingHoursSpecification?.at(-1)).toEqual({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: "Saturday",
            opens: "08:00",
            closes: "17:00",
        });
    });

    it("leaves out details that were not set", () => {
        const minimal = buildLocalBusinessJsonLd(
            {
                ...store,
                phone: null,
                facebookUrl: null,
                mapUrl: null,
                address: { line1: "1 Main St", line2: "" },
                hours: [null, null, null, null, null, null, null],
            },
            "https://x.example",
        );

        expect(minimal).not.toHaveProperty("telephone");
        expect(minimal).not.toHaveProperty("hasMap");
        expect(minimal).not.toHaveProperty("sameAs");
        expect(minimal).not.toHaveProperty("openingHoursSpecification");
        expect(minimal.address.streetAddress).toBe("1 Main St");
    });
});

describe("hasConfiguredAddress", () => {
    const original = process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1;
    afterEach(() => {
        if (original === undefined) delete process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1;
        else process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1 = original;
    });

    it("is off while the built-in placeholder address is in use", () => {
        delete process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1;
        expect(hasConfiguredAddress()).toBe(false);

        process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1 = "   ";
        expect(hasConfiguredAddress()).toBe(false);
    });

    it("turns on once the owner sets a real address", () => {
        process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1 = "24 Market Street";
        expect(hasConfiguredAddress()).toBe(true);
    });
});
