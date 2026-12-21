"use client";

import {
    ORDER_STORAGE_KEY,
    useOrderStore,
} from "@/features/order/store/order-store";
import { useEffect } from "react";

/**
 * Loads the saved order again when another tab changed it.
 *
 * Each tab keeps its own copy of the cart in memory. Without this, adding an
 * item in one tab overwrote what another tab had added, and an order sent from
 * one tab left the old cart showing (ready to be sent again) in the others.
 */
export function syncOrderFromStorage(event: Pick<StorageEvent, "key">) {
    if (event.key === ORDER_STORAGE_KEY) void useOrderStore.persist.rehydrate();
}

export function useSyncOrderAcrossTabs() {
    useEffect(() => {
        // "storage" only fires in the other tabs, never in the one that wrote.
        window.addEventListener("storage", syncOrderFromStorage);
        return () => window.removeEventListener("storage", syncOrderFromStorage);
    }, []);
}
