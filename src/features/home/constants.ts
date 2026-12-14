export const SHOP = {
    name: "Ethan Fishing",
    addressLines: [
        "Street / Building",
        "Barangay, City",
        "Province, Philippines",
    ],
    // used for the map link and the embedded map
    mapsQuery: "Ethan Fishing, Your Street, Your City",
    phone: "+63 900 000 0000",
    messengerUrl: "https://m.me/your-page",
    timeZone: "Asia/Manila",
    // 0 = Sunday ... 6 = Saturday; null = closed
    hours: [
        null,
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "18:00" },
        { open: "08:00", close: "17:00" },
    ] as ({ open: string; close: string } | null)[],
};

export const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];
