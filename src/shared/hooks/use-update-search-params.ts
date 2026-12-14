"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type ParamValue = string | number | boolean | null | undefined;
export type ParamUpdates = Record<string, ParamValue>;

type SearchParamsOptions = {
    /** "replace" avoids adding a history entry per change (good for search/filters) */
    method?: "replace" | "push";
    scroll?: boolean;
    /** values that count as "default" and are removed from the URL, e.g. { page: 1 } */
    defaults?: ParamUpdates;
};

export const useUpdateSearchParams = ({
    method = "replace",
    scroll = false,
    defaults = {},
}: SearchParamsOptions = {}) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const navigateToParams = useCallback(
        (params: URLSearchParams) => {
            const qs = params.toString();
            router[method](qs ? `${pathname}?${qs}` : pathname, { scroll });
        },
        [router, pathname, method, scroll],
    );

    /** Set, change or remove several params at once. Empty values are removed. */
    const updateParams = useCallback(
        (updates: ParamUpdates) => {
            const params = new URLSearchParams(searchParams.toString());

            for (const [key, value] of Object.entries(updates)) {
                const isEmpty =
                    value === undefined || value === null || value === "";
                const isDefault =
                    key in defaults && String(defaults[key]) === String(value);

                if (isEmpty || isDefault) {
                    params.delete(key);
                } else {
                    params.set(key, String(value));
                }
            }

            navigateToParams(params);
        },
        [searchParams, defaults, navigateToParams],
    );

    /** Remove the given keys, or every param if no keys are passed. */
    const clearParams = useCallback(
        (keys?: string[]) => {
            if (!keys) return navigateToParams(new URLSearchParams());

            const params = new URLSearchParams(searchParams.toString());
            keys.forEach((key) => params.delete(key));
            navigateToParams(params);
        },
        [searchParams, navigateToParams],
    );

    return { searchParams, updateParams, clearParams };
};
