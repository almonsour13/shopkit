"use client";

import { useEffect } from "react";
import { COMMON_COPY } from "@/shared/lib/copy";

export default function AdminError({
    error,
    retry,
}: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <h1 className="text-xl font-semibold">Admin page failed to load</h1>
            <p className="text-muted-foreground">
                Please try again. If the problem continues, contact support.
            </p>
            <button
                type="button"
                onClick={retry}
                className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
            >
                {COMMON_COPY.tryAgain}
            </button>
        </main>
    );
}
