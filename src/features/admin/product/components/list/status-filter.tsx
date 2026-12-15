import { STATUS_LABELS } from "@/features/admin/product/constants";
import { PRODUCT_STATUSES } from "@/features/admin/product/schema";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import { ChevronDown } from "lucide-react";

export type StatusFilterValue = "ALL" | (typeof PRODUCT_STATUSES)[number];

export default function StatusFilter({
    value,
    onChange,
}: {
    value: StatusFilterValue;
    onChange: (value: StatusFilterValue) => void;
}) {
    const filtered = value !== "ALL";
    const label = filtered ? STATUS_LABELS[value] : "All Status";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Filter by status: ${label}`}
                className={cn(
                    buttonVariants({
                        size: "xl",
                        variant: filtered ? "default" : "outline",
                    }),
                    "w-fit justify-between gap-2 px-4 md:min-w-24",
                )}
            >
                <span className="truncate">{label}</span>
                <ChevronDown className="size-4 shrink-0" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup
                    value={value}
                    onValueChange={(v) => onChange(v as StatusFilterValue)}
                >
                    <DropdownMenuRadioItem
                        value="ALL"
                        className="cursor-pointer"
                    >
                        All Status
                    </DropdownMenuRadioItem>
                    {PRODUCT_STATUSES.map((s) => (
                        <DropdownMenuRadioItem
                            key={s}
                            value={s}
                            className="cursor-pointer"
                        >
                            {STATUS_LABELS[s]}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
