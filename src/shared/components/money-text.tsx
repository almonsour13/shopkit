import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

type MoneyTextProps = {
    value: string | number | null | undefined;
    className?: string;
};

export function MoneyText({ value, className }: MoneyTextProps) {
    return <span className={cn(className)}>{formatMoney(value)}</span>;
}
