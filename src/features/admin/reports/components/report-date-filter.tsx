"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";

import {
    REPORT_PRESETS,
    type ReportRange,
} from "@/features/admin/reports/report-range";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/shared/components/ui/popover";
import { useMediaQuery } from "@/shared/hooks/use-media-query";

type ReportDateFilterProps = {
    range: ReportRange;
    onChange: (range: ReportRange) => void;
};

// Report days are UTC calendar days, so ISO strings are parsed and formatted
// with local date parts to keep the calendar from shifting a day.
const parseIsoDate = (value: string): Date | undefined => {
    const [year, month, day] = value.split("-").map(Number);
    if (!year || !month || !day) return undefined;
    return new Date(year, month - 1, day);
};

const toIsoDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const toDateRange = (range: ReportRange): DateRange | undefined => {
    const from = parseIsoDate(range.from);
    const to = parseIsoDate(range.to);
    if (!from) return undefined;
    return { from, to };
};

export default function ReportDateFilter({
    range,
    onChange,
}: ReportDateFilterProps) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<DateRange | undefined>(() =>
        toDateRange(range),
    );
    const selected = toDateRange(range);
    const showTwoMonths = useMediaQuery("(min-width: 640px)");

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) setDraft(selected);
        setOpen(nextOpen);
    };

    const handleSelect = (next: DateRange | undefined, triggerDate: Date) => {
        // A complete range is already shown when the popover opens, so the
        // first click starts a fresh range instead of moving the old end date.
        if (draft?.from && draft.to) {
            setDraft({ from: triggerDate, to: undefined });
            return;
        }

        setDraft(next);
        if (next?.from && next.to) {
            onChange({ from: toIsoDate(next.from), to: toIsoDate(next.to) });
            setOpen(false);
        }
    };

    return (
        <section
            aria-label="Report period"
            className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between"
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

            <Field className="w-full sm:w-auto lg:flex-row">
                <FieldLabel htmlFor="report-date-range">Date range</FieldLabel>
                <Popover open={open} onOpenChange={handleOpenChange}>
                    <PopoverTrigger
                        render={
                            <Button
                                id="report-date-range"
                                type="button"
                                variant="outline"
                                className="w-full justify-start font-normal sm:w-64"
                            />
                        }
                    >
                        <CalendarIcon data-icon="inline-start" aria-hidden />
                        {selected?.from ? (
                            selected.to ? (
                                <>
                                    {format(selected.from, "LLL dd, y")} –{" "}
                                    {format(selected.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(selected.from, "LLL dd, y")
                            )
                        ) : (
                            <span>Pick a date range</span>
                        )}
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            mode="range"
                            defaultMonth={draft?.from ?? selected?.from}
                            selected={draft}
                            onSelect={handleSelect}
                            numberOfMonths={showTwoMonths ? 2 : 1}
                        />
                    </PopoverContent>
                </Popover>
            </Field>
            <p className="text-xs text-muted-foreground lg:hidden">
                Days follow the UTC calendar.
            </p>
        </section>
    );
}
