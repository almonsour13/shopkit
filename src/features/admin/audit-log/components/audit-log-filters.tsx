import {
    AUDIT_CATEGORIES,
    AUDIT_DATE_RANGES,
    getAuditActionOptions,
    getAuditCategoryLabel,
    type AuditAction,
    type AuditCategory,
    type AuditDateRange,
} from "@/features/admin/audit-log/constants";
import { SearchInput } from "@/shared/components/search-input";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

type AuditLogFiltersProps = {
    search: string;
    onSearchChange: (value: string) => void;
    category: AuditCategory | "all";
    onCategoryChange: (value: AuditCategory | "all") => void;
    action: AuditAction | "all";
    onActionChange: (value: AuditAction | "all") => void;
    range: AuditDateRange;
    onRangeChange: (value: AuditDateRange) => void;
    hasFilters: boolean;
    onClear: () => void;
};

const CATEGORY_ITEMS = [
    { value: "all", label: "All categories" },
    ...AUDIT_CATEGORIES,
];

const RANGE_ITEMS = [...AUDIT_DATE_RANGES];

type FilterDropdownProps = {
    label: string;
    value: string;
    items: { value: string; label: string }[];
    onChange: (value: string) => void;
    className?: string;
};

function FilterDropdown({
    label,
    value,
    items,
    onChange,
    className,
}: FilterDropdownProps) {
    const selectedLabel =
        items.find((item) => item.value === value)?.label ?? label;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    className={`justify-between ${className ?? ""}`}
                    aria-label={label}
                >
                    <span className="truncate">{selectedLabel}</span>
                    <ChevronDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
                    {items.map((item) => (
                        <DropdownMenuRadioItem
                            key={item.value}
                            value={item.value}
                        >
                            {item.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
export default function AuditLogFilters({
    search,
    onSearchChange,
    category,
    onCategoryChange,
    action,
    onActionChange,
    range,
    onRangeChange,
    hasFilters,
    onClear,
}: AuditLogFiltersProps) {
    const actionItems = [
        {
            value: "all",
            label:
                category === "all"
                    ? "All actions"
                    : `All ${getAuditCategoryLabel(category).toLowerCase()} actions`,
        },
        ...getAuditActionOptions(category),
    ];

    return (
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
            <SearchInput
                search={search}
                onSearchChange={onSearchChange}
                label="Search audit log"
                placeholder="Search activity, summary, or user..."
                className="w-full xl:max-w-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
                <FilterDropdown
                    label="Filter by category"
                    value={category}
                    items={CATEGORY_ITEMS}
                    onChange={(value) =>
                        onCategoryChange(value as AuditCategory | "all")
                    }
                    className="w-full sm:w-40"
                />

                <FilterDropdown
                    label="Filter by action"
                    value={action}
                    items={actionItems}
                    onChange={(value) =>
                        onActionChange(value as AuditAction | "all")
                    }
                    className="w-full sm:w-48"
                />

                <FilterDropdown
                    label="Filter by date range"
                    value={range}
                    items={RANGE_ITEMS}
                    onChange={(value) => onRangeChange(value as AuditDateRange)}
                    className="w-full sm:w-36"
                />
                {hasFilters && (
                    <Button type="button" variant="ghost" onClick={onClear}>
                        Clear filters
                    </Button>
                )}
            </div>
        </div>
    );
}
