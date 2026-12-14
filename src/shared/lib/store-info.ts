const LATITUDE = 6.90177;
const LONGITUDE = 126.01524;

const FACEBOOK_PAGE = "aandjstore";

type Hours = { open: string; close: string } | null;
export const STORE_INFO = {
    name: "A&J Store",
    facebookUrl: `https://www.facebook.com/${FACEBOOK_PAGE}`,
    messengerUrl: `https://m.me/${FACEBOOK_PAGE}`,
    phone: null as string | null, // e.g. "+63 900 000 0000"; hidden while null
    address: {
        line1: "Aroma 1, Poblacion",
        line2: "Lupon 8207, Philippines",
    },
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${LATITUDE},${LONGITUDE}`,
    mapEmbedUrl: `https://www.google.com/maps?q=${LATITUDE},${LONGITUDE}&z=17&output=embed`,
    timeZone: "Asia/Manila",
    hours: [
        null,
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "17:00" },
    ] as Hours[],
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
