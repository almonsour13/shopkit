"use client";

import ScrollAreaEdgeFade from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { STOCK_STATE_STYLES, SUMMARY_CARDS } from "../../constants";
import { useAdminInventorySummary } from "../../hooks/use-admin-inventor-summary";
import type { InventoryFilter } from "../../hooks/use-admin-inventory";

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
                : SUMMARY_CARDS.map((card) => {
                      const active = value === card.key;
                      const count =
                          summary?.[card.key === "all" ? "total" : card.key];
                      const style = card.state
                          ? STOCK_STATE_STYLES[card.state]
                          : null;

                      return (
                          <Button
                              key={card.key}
                              variant={active ? "default" : "outline"}
                              aria-pressed={active}
                              onClick={() => onChange(card.key)}
                              className={cn(
                                  "shrink-0",
                                  //   style && !active && style.border,
                              )}
                          >
                              {/* {style && (
                                  <span
                                      className={cn(
                                          "size-2 rounded-full",
                                          style.bgColor,
                                      )}
                                      aria-hidden
                                  />
                              )} */}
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
