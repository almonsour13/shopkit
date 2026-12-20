"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useRecentStockActivity } from "@/features/admin/dashboard/hooks/use-recent-stock-activity";
import { useHasPermission } from "@/features/auth";
import { DateText } from "@/shared/components/date-text";
import { IconBadge } from "@/shared/components/icon-badge";
import { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";
import { cn } from "@/shared/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function RecentStockActivityCard() {
    const canViewInventory = useHasPermission("inventory.view");
    const canViewProducts = useHasPermission("products.view");
    const query = useRecentStockActivity();
    const movements = query.data ?? [];

    return (
        <DashboardCard
            title="Recent stock activity"
            action={
                canViewInventory
                    ? { href: "/admin/inventory/movements", label: "View all" }
                    : undefined
            }
            query={query}
            empty={movements.length === 0 && "No stock changes yet."}
        >
            <ul className="divide-y">
                {movements.map((m) => {
                    const added = m.delta > 0;
                    const Icon = added ? ArrowUpRight : ArrowDownRight;

                    return (
                        <li
                            key={m.id}
                            className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                        >
                            <IconBadge
                                icon={Icon}
                                size="sm"
                                tone={added ? "soft" : "destructive"}
                            />

                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                {canViewProducts ? (
                                    <Link
                                        href={`/admin/products/${m.product.slug}`}
                                        className="block truncate font-medium hover:underline"
                                    >
                                        {m.product.name}
                                    </Link>
                                ) : (
                                    <span className="block truncate font-medium">
                                        {m.product.name}
                                    </span>
                                )}
                                <p className="truncate text-xs text-muted-foreground">
                                    {STOCK_MOVEMENT_LABELS[m.type]} ·{" "}
                                    {m.createdBy?.name ?? "Unknown"} ·{" "}
                                    <DateText value={m.createdAt} />
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-col gap-1 text-right tabular-nums">
                                <p
                                    className={cn(
                                        "text-base font-semibold",
                                        added
                                            ? "text-primary"
                                            : "text-destructive",
                                    )}
                                >
                                    {added ? `+${m.delta}` : m.delta}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {m.stockAfter} in stock
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </DashboardCard>
    );
}
