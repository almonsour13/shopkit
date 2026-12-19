// Moved from features/admin/dashboard so reports and inventory can use it without importing another feature.
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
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
        <Card className="overflow-hidden">
            <CardHeader className="border-b bg-transparent">
                <CardTitle>{title}</CardTitle>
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
            <CardContent>
                {query.isPending ? (
                    <div
                        className="flex flex-col gap-3"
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
                    // Reset standalone ErrorState padding inside CardContent.
                    <ErrorState
                        message={errorMessage(query.error)}
                        onRetry={() => query.refetch()}
                        retrySize="sm"
                        className="gap-2 p-0 text-sm"
                    />
                ) : empty ? (
                    <EmptyState
                        title={empty}
                        className="rounded-none border-0 px-0 py-6"
                    />
                ) : (
                    children
                )}
            </CardContent>
        </Card>
    );
}
