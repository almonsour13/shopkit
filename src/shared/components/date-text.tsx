import { dateFormat, longDateFormat } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

type DateTextProps = {
    value: Date | string;
    variant?: "medium" | "long";
    className?: string;
};

export function DateText({ value, variant = "medium", className }: DateTextProps) {
    const date = value instanceof Date ? value : new Date(value);
    const formatted =
        variant === "long"
            ? longDateFormat.format(date)
            : dateFormat.format(date);

    return <time className={cn(className)} dateTime={date.toISOString()}>{formatted}</time>;
}
