"use client";

import {
    describeOrderEditChanges,
    type OrderEditChangeSummary,
} from "@/features/admin/orders/lib/order-edit";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { CardFooter } from "@/shared/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

type OrderEditFooterProps = {
    summary: { count: number; total: number; items: number };
    changes: OrderEditChangeSummary;
    hasChanges: boolean;
    isSaving: boolean;
    error: string | null;
    onCancel: () => void;
    children?: ReactNode;
};

export default function OrderEditFooter({
    summary,
    changes,
    hasChanges,
    isSaving,
    error,
    onCancel,
    children,
}: OrderEditFooterProps) {
    const changeText = describeOrderEditChanges(changes);

    return (
        <CardFooter className="flex shrink-0 flex-col gap-3 border-t bg-muted/30 p-4">
            {children}
            {error && (
                <div
                    role="alert"
                    className="flex w-full items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                    <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden
                    />
                    <p className="font-medium">{error}</p>
                </div>
            )}

            <div className="flex w-full items-end justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Total
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {summary.items}{" "}
                        {summary.items === 1 ? "product" : "products"} ·{" "}
                        {summary.count}{" "}
                        {summary.count === 1 ? "unit" : "units"}
                    </p>
                </div>
                <p className="text-2xl font-semibold tabular-nums tracking-tight">
                    <MoneyText value={summary.total} />
                </p>
            </div>

            <div className="flex w-full flex-col gap-2">
                <p
                    className="min-h-5 text-xs text-muted-foreground"
                    aria-live="polite"
                >
                    {hasChanges ? (
                        <>
                            <span className="font-medium text-foreground">
                                Unsaved changes
                            </span>
                            {changeText && <> · {changeText}</>}
                        </>
                    ) : (
                        "No changes yet"
                    )}
                </p>
                <div className="flex w-full items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        className="flex-1"
                        disabled={isSaving}
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        size="xl"
                        className="flex-1"
                        disabled={
                            !hasChanges || isSaving || summary.items === 0
                        }
                    >
                        {isSaving && (
                            <Loader2
                                className="size-4 animate-spin"
                                aria-hidden
                            />
                        )}
                        {isSaving ? "Saving..." : "Save changes"}
                    </Button>
                </div>
            </div>
        </CardFooter>
    );
}
