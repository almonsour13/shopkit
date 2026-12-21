"use client";

import { Button, buttonVariants } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useEffect } from "react";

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
        <main
            role="alert"
            className="flex min-h-64 flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
        >
            <div className="flex max-w-md flex-col gap-1">
                <h1 className="text-xl font-semibold">
                    We couldn&apos;t load this page
                </h1>
                <p className="text-sm text-muted-foreground">
                    Something went wrong on our side. Try again, and if it keeps
                    happening, go back to the dashboard.
                </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
                <Button type="button" size="xl" onClick={retry}>
                    {COMMON_COPY.tryAgain}
                </Button>
                <Link
                    href="/admin"
                    className={cn(
                        buttonVariants({ variant: "outline", size: "xl" }),
                    )}
                >
                    Back to dashboard
                </Link>
            </div>
        </main>
    );
}
