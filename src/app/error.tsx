"use client";

import Link from "next/link";
import { useEffect } from "react";
import { COMMON_COPY } from "@/shared/lib/copy";

interface ErrorPageProps {
    error: Error & { digest?: string };
    retry: () => void;
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
            <h1 className="text-3xl font-bold tracking-tight">
                Something went wrong
            </h1>
            <p className="max-w-md text-muted-foreground">
                We couldn&apos;t load this page. Please try again.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <button
                    type="button"
                    onClick={retry}
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                >
                    {COMMON_COPY.tryAgain}
                </button>
                <Link
                    href="/"
                    className="rounded-md border px-4 py-2 hover:bg-muted"
                >
                    Go home
                </Link>
            </div>
        </main>
    );
}
