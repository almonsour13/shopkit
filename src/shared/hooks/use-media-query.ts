import { useSyncExternalStore } from "react";

/** SSR-safe: reports false on the server and during hydration, then the real value. */
export function useMediaQuery(query: string) {
    return useSyncExternalStore(
        (notify) => {
            const media = window.matchMedia(query);
            media.addEventListener("change", notify);
            return () => media.removeEventListener("change", notify);
        },
        () => window.matchMedia(query).matches,
        () => false,
    );
}
