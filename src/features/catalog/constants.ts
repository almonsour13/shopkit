export const LOW_STOCK_THRESHOLD = 5;

// New: one grid definition for the product list and its loading skeleton
// (each file used to carry its own copy of this string).
export const CATALOG_GRID =
    "grid grid-cols-2 gap-x-2 sm:gap-x-4 gap-y-4 sm:gap-y-8 md:grid-cols-3 xl:grid-cols-5";

// Real image widths for the tile photo, so the browser doesn't fetch a
// 160px image and stretch it to 300px+.
export const TILE_IMAGE_SIZES =
    "(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw";
