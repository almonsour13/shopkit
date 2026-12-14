"use client";

import ScrollAreaEdgeFade from "@/shared/components/scroll-area-edge-fade";
import { Button } from "@/shared/components/ui/button";
import { STOCK_MOVEMENT_LABELS, STOCK_MOVEMENT_TYPES } from "../../constants";
import type {
    MovementTypeFilter,
    StockMovementType,
} from "../../hooks/use-admin-stock-movements";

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
    summary,
}: {
    value: MovementTypeFilter;
    onChange: (type: MovementTypeFilter) => void;
    summary?: { total: number } & Record<StockMovementType, number>;
}) {
    return (
        <ScrollAreaEdgeFade
            hideScrollbar={false}
            className="flex gap-2 overflow-x-auto"
            fadeClassName="from-sidebar"
        >
            {TABS.map((tab) => {
                const active = value === tab.key;
                const count =
                    tab.key === "ALL" ? summary?.total : summary?.[tab.key];
                return (
                    <Button
                        key={tab.key}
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
