import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import Link from "next/link";
import type { ReactNode } from "react";

type QueryState = {
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
};

export default function DashboardCard({
    title,
    action,
    controls,
    query,
    empty,
    children,
}: {
    title: string;
    action?: { href: string; label: string };
    /** always-visible header content (filters, range tabs), kept during loading, error and empty states */
    controls?: ReactNode;
    query: QueryState;
    /** when set, shown instead of the children (for example "No orders yet.") */
    empty?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Card className=" ">
            <CardHeader className="border-b">
                <CardTitle className="">{title}</CardTitle>
                {(controls || action) && (
                    <CardAction className="flex items-center gap-3">
                        {controls}
                        {action && (
                            <Link
                                href={action.href}
                                className="text-sm text-primary hover:underline underline-offset-2"
                            >
                                {action.label}
                            </Link>
                        )}
                    </CardAction>
                )}
            </CardHeader>
            <CardContent className="">
                {query.isPending ? (
                    <div
                        className="space-y-3"
                        aria-busy="true"
                        aria-live="polite"
                    >
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-10 animate-pulse rounded-md bg-muted"
                            />
                        ))}
                        <span className="sr-only">Loading {title}...</span>
                    </div>
                ) : query.isError ? (
                    <div className="flex flex-col items-start gap-2">
                        <p className="text-sm text-destructive">
                            {errorMessage(query.error)}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => query.refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : empty ? (
                    <div className="text-sm text-muted-foreground">{empty}</div>
                ) : (
                    children
                )}
            </CardContent>
        </Card>
    );
}
