"use client";

import {
    ORDER_STATUS_LABELS,
    ORDER_STATUSES,
} from "@/features/admin/orders/constants";
import { useAdminOrderSummary } from "@/features/admin/orders/hooks/use-admin-order-summary";
import type { OrderStatusFilter } from "@/features/admin/orders/hooks/use-admin-orders";
import { ScrollAreaEdgeFade } from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

const TABS: { key: OrderStatusFilter; label: string }[] = [
    { key: "ALL", label: "All orders" },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: ORDER_STATUS_LABELS[s] })),
];

// one skeleton per tab, with varied widths so it looks natural
const SKELETON_WIDTHS = ["w-24", "w-20", "w-24", "w-28", "w-24", "w-28"];

export default function OrderStatusTabs({
    value,
    onChange,
}: {
    value: OrderStatusFilter;
    onChange: (status: OrderStatusFilter) => void;
}) {
    const { data: summary, isPending } = useAdminOrderSummary();

    return (
        <ScrollAreaEdgeFade
            contentClassName="gap-2"
            fadeClassName="from-background"
        >
            {isPending
                ? SKELETON_WIDTHS.map((width, i) => (
                      <Skeleton
                          key={i}
                          className={cn(
                              buttonVariants({ size: "xl" }),
                              "bg-card shrink-0",
                              width,
                          )}
                      />
                  ))
                : TABS.map((tab) => {
                      const active = value === tab.key;
                      const count =
                          tab.key === "ALL"
                              ? summary?.total
                              : summary?.[tab.key];
                      return (
                          <Button
                              key={tab.key}
                              size="sm"
                              variant={active ? "default" : "outline"}
                              aria-pressed={active}
                              onClick={() => onChange(tab.key)}
                          >
                              {tab.label}
                              <span className="tabular-nums opacity-70">
                                  {count ?? "–"}
                              </span>
                          </Button>
                      );
                  })}
        </ScrollAreaEdgeFade>
    );
}
