"use client";

import { useDebounce } from "@/shared/hooks/use-debounce";
import type { ParamUpdates } from "@/shared/hooks/use-update-search-params";
import { useEffect, useRef, useState } from "react";

export type SearchSyncDecision =
    | { type: "adopt"; value: string }
    | { type: "write"; value: string }
    | { type: "none" };

/**
 * Decides what to do after the URL value, the box text or the debounced text
 * changed. Pure, so the rules are tested without a browser.
 */
export function decideSearchSync({
    urlValue,
    previousUrlValue,
    written,
    search,
    debounced,
}: {
    urlValue: string;
    previousUrlValue: string;
    /** values this hook already put in the URL */
    written: readonly string[];
    search: string;
    debounced: string;
}): SearchSyncDecision {
    const typed = search.trim();

    // A link, the menu or Back changed the URL: show it in the box.
    if (
        urlValue !== previousUrlValue &&
        !written.includes(urlValue) &&
        urlValue !== typed
    ) {
        return { type: "adopt", value: urlValue };
    }

    // Write only once the text has settled, so a stale value from before an
    // outside change is never written back.
    if (debounced === typed && debounced !== urlValue) {
        return { type: "write", value: debounced };
    }

    return { type: "none" };
}

type UseUrlSearchOptions = {
    searchParams: { get(name: string): string | null };
    updateParams: (updates: ParamUpdates) => void;
    param?: string;
};

// The search box on every admin list keeps its text in the URL (?q=...), so a
// page can be bookmarked or shared. Each list had its own copy of this logic,
// and the copies only wrote typing to the URL, never the other way: clicking a
// link to the same page (the sidebar item, a dashboard shortcut) cleared the
// filters in the URL but left the old text in the box, and a moment later the
// old text was written back, undoing the click. This hook does both directions.
export function useUrlSearch({
    searchParams,
    updateParams,
    param = "q",
}: UseUrlSearchOptions) {
    const urlValue = searchParams.get(param) ?? "";
    const [search, setSearch] = useState(urlValue);
    const debouncedSearch = useDebounce(search.trim());

    // Values this hook already put in the URL, so they aren't mistaken for a
    // change made from outside while the URL catches up with fast typing.
    const written = useRef<string[]>([]);
    const previousUrlValue = useRef(urlValue);

    useEffect(() => {
        const decision = decideSearchSync({
            urlValue,
            previousUrlValue: previousUrlValue.current,
            written: written.current,
            search,
            debounced: debouncedSearch,
        });
        previousUrlValue.current = urlValue;

        if (decision.type === "adopt") {
            written.current = [];
            setSearch(decision.value);
        } else if (decision.type === "write") {
            written.current = [...written.current.slice(-4), decision.value];
            updateParams({ [param]: decision.value, page: 1 });
        }
    }, [urlValue, search, debouncedSearch, updateParams, param]);

    return { search, setSearch, debouncedSearch };
}
