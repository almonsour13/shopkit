import { useSyncExternalStore } from "react";

const subscribeToMountedState = () => () => {};

/** false on the server and during hydration, true once mounted on the client. */
export function useMounted() {
    return useSyncExternalStore(
        subscribeToMountedState,
        () => true,
        () => false,
    );
}
