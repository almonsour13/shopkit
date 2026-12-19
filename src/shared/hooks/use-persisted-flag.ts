"use client";

import { useCallback, useSyncExternalStore } from "react";

// New: a true/false setting that is remembered in this browser (for example
// "is the sidebar footer open"). It is per device and not shared with other
// admins. If storage is unavailable (private mode, blocked), it still works
// for the current page view.

const listeners = new Set<() => void>();
const memory = new Map<string, boolean>();

function emit() {
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener); // another tab changed it
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}

/** Saved value if there is one, otherwise the fallback. */
export function readStoredFlag(key: string, fallback: boolean): boolean {
    const inMemory = memory.get(key);
    if (inMemory !== undefined) return inMemory;

    try {
        const stored = window.localStorage.getItem(key);
        if (stored === "1") return true;
        if (stored === "0") return false;
    } catch {
        // storage blocked: use the fallback
    }
    return fallback;
}

export function writeStoredFlag(key: string, value: boolean) {
    memory.set(key, value);
    try {
        window.localStorage.setItem(key, value ? "1" : "0");
    } catch {
        // kept in memory only
    }
}

/**
 * @param getDefault used until the person chooses; runs in the browser only.
 * @param serverDefault what the server renders (the hook then switches to the
 *   real value on the client without a hydration warning).
 */
export function usePersistedFlag(
    key: string,
    getDefault: () => boolean,
    serverDefault = true,
) {
    const value = useSyncExternalStore(
        subscribe,
        () => readStoredFlag(key, getDefault()),
        () => serverDefault,
    );

    const setValue = useCallback(
        (next: boolean) => {
            writeStoredFlag(key, next);
            emit();
        },
        [key],
    );

    return [value, setValue] as const;
}
