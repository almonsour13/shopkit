import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false on the server and during hydration, true once mounted on the client. */
export function useMounted() {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
