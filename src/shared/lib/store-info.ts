// Single source of truth for business details. Reuse anywhere (footer,
// contact section, metadata) instead of repeating strings.

const LAT = 6.90177;
const LNG = 126.01524;

export const STORE_INFO = {
    facebookUrl: "https://www.facebook.com/aandjstore",
    address: {
        line1: "Aroma 1, Poblacion",
        line2: "Lupon 8207, Philippines",
    },
    // Opens the pin in Google Maps (works in the app on phones).
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${LAT},${LNG}`,
} as const;
