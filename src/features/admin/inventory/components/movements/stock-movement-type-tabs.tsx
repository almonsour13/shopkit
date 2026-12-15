"use client";

import {
    STOCK_MOVEMENT_LABELS,
    STOCK_MOVEMENT_TYPES,
} from "@/features/admin/inventory/constants";
import type {
    MovementTypeFilter,
    StockMovementType,
} from "@/features/admin/inventory/hooks/use-admin-stock-movements";
import { ScrollAreaEdgeFade } from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { useAdminStockMovementsSummary } from "../../hooks/use-admin-stock-movements-summary";

const SKELETON_WIDTHS = ["w-28", "w-32", "w-24", "w-28"];
const TABS: { key: MovementTypeFilter; label: string }[] = [
    { key: "ALL", label: "All" },
    ...STOCK_MOVEMENT_TYPES.map((t) => ({
        key: t,
        label: STOCK_MOVEMENT_LABELS[t],
    })),
];

export default function StockMovementTypeTabs({
    value,
    onChange,
}: {
    value: MovementTypeFilter;
    onChange: (type: MovementTypeFilter) => void;
    summary?: { total: number } & Record<StockMovementType, number>;
}) {
    const { data: summary, isPending } = useAdminStockMovementsSummary();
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
                              "shrink-0 bg-card",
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
                              size="lg"
                              className="shrink-0"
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
