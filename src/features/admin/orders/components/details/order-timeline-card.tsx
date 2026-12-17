// order-timeline-card.tsx
import { ORDER_STATUS_LABELS } from "@/features/admin/orders/constants";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { DateText } from "@/shared/components/date-text";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

type Step = { title: string; detail?: ReactNode; dot: string };

function buildTimeline(order: AdminOrderDetails): Step[] {
    const steps: Step[] = [
        {
            title: "Order placed",
            detail: <DateText value={order.createdAt} />,
            dot: "bg-primary",
        },
    ];

    const reviewer = order.reviewedBy ? ` by ${order.reviewedBy.name}` : "";
    const reviewedAt = order.reviewedAt ? (
        <DateText value={order.reviewedAt} />
    ) : null;

    switch (order.status) {
        case "PENDING":
            steps.push({ title: "Awaiting review", dot: "bg-secondary" });
            break;
        case "CANCELLED":
            steps.push({
                title: "Cancelled before approval",
                detail: <DateText value={order.updatedAt} />,
                dot: "bg-muted-foreground",
            });
            break;
        case "VOIDED":
            steps.push({
                title: ORDER_STATUS_LABELS.VOIDED,
                detail: <DateText value={order.updatedAt} />,
                dot: "bg-destructive",
            });
            break;
        case "REJECTED":
            steps.push({
                title: `Rejected${reviewer}`,
                detail: reviewedAt,
                dot: "bg-destructive",
            });
            break;
        case "APPROVED":
        case "COMPLETED":
            steps.push({
                title: `Approved${reviewer}`,
                detail: reviewedAt,
                dot: "bg-primary",
            });
            if (order.status === "COMPLETED") {
                steps.push({
                    title: ORDER_STATUS_LABELS.COMPLETED,
                    detail: <DateText value={order.updatedAt} />,
                    dot: "bg-primary",
                });
            }
            if (order.returnedAt) {
                steps.push({
                    title: "Returned",
                    detail: <DateText value={order.returnedAt} />,
                    dot: "bg-muted-foreground",
                });
            }
            break;
    }
    return steps;
}

export default function OrderTimelineCard({
    order,
}: {
    order: AdminOrderDetails;
}) {
    const steps = buildTimeline(order);

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
                <ol className="text-sm">
                    {steps.map((step, i) => {
                        const last = i === steps.length - 1;

                        return (
                            <li
                                key={step.title}
                                className={cn(
                                    "relative flex gap-3",
                                    !last && "pb-5",
                                )}
                            >
                                {!last && (
                                    <span
                                        className="absolute left-1.5 top-4 bottom-0 w-px bg-border"
                                        aria-hidden
                                    />
                                )}
                                <span
                                    className={cn(
                                        "relative mt-1 size-3 shrink-0 rounded-full ring-4 ring-background",
                                        step.dot,
                                    )}
                                    aria-hidden
                                />
                                <div className="flex flex-col gap-1">
                                    <p
                                        className={cn(
                                            last
                                                ? "font-semibold"
                                                : "font-medium text-muted-foreground",
                                        )}
                                    >
                                        {step.title}
                                    </p>
                                    {step.detail && (
                                        <p className="text-xs text-muted-foreground">
                                            {step.detail}
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </CardContent>
        </Card>
    );
}
