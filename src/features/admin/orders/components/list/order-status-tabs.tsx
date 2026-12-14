"use client";

import ScrollAreaEdgeFade from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUSES } from "../../constants";
import { useAdminOrderSummary } from "../../hooks/use-admin-order-summary";
import type { OrderStatusFilter } from "../../hooks/use-admin-orders";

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
            hideScrollbar={false}
            className="flex gap-2 overflow-x-auto"
            fadeClassName="from-sidebar"
        >
            {isPending
                ? SKELETON_WIDTHS.map((width, i) => (
                      <Skeleton
                          key={i}
                          className={cn(
                              buttonVariants(),
                              "shrink-0 bg-muted",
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
