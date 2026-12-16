"use client";

import { SUMMARY_CARDS } from "@/features/admin/inventory/constants";
import { useAdminInventorySummary } from "@/features/admin/inventory/hooks/use-admin-inventory-summary";
import type { InventoryFilter } from "@/features/admin/inventory/types";
import { ScrollAreaEdgeFade } from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

// one skeleton per tab, with varied widths so it looks natural
const SKELETON_WIDTHS = ["w-28", "w-32", "w-24", "w-28"];

export default function InventoryFilterTabs({
    value,
    onChange,
}: {
    value: InventoryFilter;
    onChange: (filter: InventoryFilter) => void;
}) {
    const { data: summary, isPending } = useAdminInventorySummary();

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
                              buttonVariants({ size: "lg" }),
                              "shrink-0 bg-card",
                              width,
                          )}
                      />
                  ))
                : SUMMARY_CARDS.map((card) => {
                      const active = value === card.key;
                      const count =
                          summary?.[card.key === "all" ? "total" : card.key];
                      return (
                          <Button
                              key={card.key}
                              size="lg"
                              variant={active ? "default" : "outline"}
                              aria-pressed={active}
                              onClick={() => onChange(card.key)}
                              className={cn("shrink-0")}
                          >
                              {card.label}
                              <span className="tabular-nums opacity-70">
                                  {count ?? "–"}
                              </span>
                          </Button>
                      );
                  })}
        </ScrollAreaEdgeFade>
    );
}
