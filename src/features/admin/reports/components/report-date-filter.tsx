"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";

export default function ReportDateFilter({
    from, to, onFromChange, onToChange,
}: {
    from: string; to: string;
    onFromChange: (value: string) => void;
    onToChange: (value: string) => void;
}) {
    return (
        <Card className="overflow-hidden">
            <CardHeader className="border-b bg-transparent">
                <CardTitle>Date range</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-end">
                <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                    From
                    <Input type="date" value={from} max={to} onChange={(event) => onFromChange(event.target.value)} />
                </label>
                <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                    To
                    <Input type="date" value={to} min={from} onChange={(event) => onToChange(event.target.value)} />
                </label>
                <p className="pb-2 text-xs text-muted-foreground">Dates use UTC calendar days.</p>
            </CardContent>
        </Card>
    );
}
