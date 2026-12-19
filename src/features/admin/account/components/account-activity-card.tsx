import type { AdminActivity } from "@/features/admin/account/server";
import { DateText } from "@/shared/components/date-text";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";

// New: a 30 day summary of this admin's own work.
export default function AccountActivityCard({
    activity,
}: {
    activity: AdminActivity;
}) {
    const stats = [
        { label: "Online orders reviewed", value: activity.onlineOrdersReviewed },
        { label: "Walk-in sales recorded", value: activity.walkInSales },
        { label: "Stock updates", value: activity.stockUpdates },
        { label: "Products added", value: activity.productsAdded },
    ];

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Your activity</CardTitle>
                <CardDescription>
                    What you did in the last {activity.days} days.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <dl className="grid grid-cols-2 gap-3">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3"
                        >
                            <dd className="text-2xl font-semibold tabular-nums tracking-tight">
                                {stat.value}
                            </dd>
                            <dt className="text-xs text-muted-foreground">
                                {stat.label}
                            </dt>
                        </div>
                    ))}
                </dl>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Last activity</span>
                    <span className="font-medium">
                        {activity.lastActiveAt ? (
                            <DateText value={activity.lastActiveAt} />
                        ) : (
                            "Nothing recorded yet"
                        )}
                    </span>
                </div>
                {activity.salesVoided > 0 && (
                    <p className="text-xs text-muted-foreground">
                        Includes {activity.salesVoided} sale
                        {activity.salesVoided === 1 ? "" : "s"} you voided in
                        this period.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
