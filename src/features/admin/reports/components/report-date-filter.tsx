"use client";

import {
    REPORT_PRESETS,
    type ReportRange,
} from "@/features/admin/reports/report-range";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

type ReportDateFilterProps = {
    range: ReportRange;
    onChange: (range: ReportRange) => void;
};

export default function ReportDateFilter({
    range,
    onChange,
}: ReportDateFilterProps) {
    return (
        <section
            aria-label="Report period"
            className="flex flex-col gap-3 rounded-md border bg-card p-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between"
        >
            <div className="flex flex-wrap gap-2">
                {REPORT_PRESETS.map((preset) => {
                    const value = preset.range();
                    const active =
                        value.from === range.from && value.to === range.to;

                    return (
                        <Button
                            key={preset.label}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            aria-pressed={active}
                            onClick={() => onChange(value)}
                        >
                            {preset.label}
                        </Button>
                    );
                })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                    From
                    <Input
                        type="date"
                        value={range.from}
                        max={range.to}
                        onChange={(event) =>
                            onChange({ ...range, from: event.target.value })
                        }
                    />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                    To
                    <Input
                        type="date"
                        value={range.to}
                        min={range.from}
                        onChange={(event) =>
                            onChange({ ...range, to: event.target.value })
                        }
                    />
                </label>
            </div>
            <p className="text-xs text-muted-foreground lg:basis-full">
                Dates use the UTC calendar, the same as the Dashboard.
            </p>
        </section>
    );
}
