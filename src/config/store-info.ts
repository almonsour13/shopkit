type Hours = { open: string; close: string } | null;

const DEFAULT_HOURS: Hours[] = [
    null,
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "17:00" },
];

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function getEnvValue(value: string | undefined, fallback: string) {
    return value?.trim() || fallback;
}

function getOptionalEnvValue(value: string | undefined, fallback: string) {
    return value === undefined ? fallback : value.trim();
}

function isOpenHours(value: unknown): value is Exclude<Hours, null> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }

    const hours = value as { open?: unknown; close?: unknown };
    return (
        typeof hours.open === "string" &&
        TIME_PATTERN.test(hours.open) &&
        typeof hours.close === "string" &&
        TIME_PATTERN.test(hours.close)
    );
}

function readHours(value: string | undefined): Hours[] {
    if (!value?.trim()) return DEFAULT_HOURS;

    let parsed: unknown;
    try {
        parsed = JSON.parse(value);
    } catch {
        throw new Error(
            "NEXT_PUBLIC_STORE_HOURS must be a JSON array with one entry per weekday.",
        );
    }

    if (
        !Array.isArray(parsed) ||
        parsed.length !== 7 ||
        !parsed.every((entry) => entry === null || isOpenHours(entry))
    ) {
        throw new Error(
            "NEXT_PUBLIC_STORE_HOURS must contain seven null or {open, close} entries, ordered Sunday through Saturday.",
        );
    }

    return parsed as Hours[];
}

const phone = process.env.NEXT_PUBLIC_STORE_PHONE?.trim();

export const STORE_INFO = {
    name: getEnvValue(process.env.NEXT_PUBLIC_STORE_NAME, "A&J Store"),
    description: getEnvValue(
        process.env.NEXT_PUBLIC_STORE_DESCRIPTION,
        "Quality fishing equipment. Build your order and send it via Messenger.",
    ),
    facebookUrl: getOptionalEnvValue(
        process.env.NEXT_PUBLIC_STORE_FACEBOOK_URL,
        "https://www.facebook.com/aandjstore",
    ) || null,
    phone: phone || null,
    address: {
        line1: getEnvValue(
            process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE1,
            "Aroma 1, Poblacion",
        ),
        line2: getOptionalEnvValue(
            process.env.NEXT_PUBLIC_STORE_ADDRESS_LINE2,
            "Lupon 8207, Philippines",
        ),
    },
    mapUrl: getOptionalEnvValue(
        process.env.NEXT_PUBLIC_STORE_MAP_URL,
        "https://www.google.com/maps/search/?api=1&query=6.90177,126.01524",
    ) || null,
    mapEmbedUrl: getOptionalEnvValue(
        process.env.NEXT_PUBLIC_STORE_MAP_EMBED_URL,
        "https://www.google.com/maps?q=6.90177,126.01524&z=17&output=embed",
    ) || null,
    timeZone: getEnvValue(
        process.env.NEXT_PUBLIC_STORE_TIME_ZONE,
        "Asia/Manila",
    ),
    hours: readHours(process.env.NEXT_PUBLIC_STORE_HOURS),
} as const;

export const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
] as const;
