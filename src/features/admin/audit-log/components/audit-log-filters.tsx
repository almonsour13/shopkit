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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";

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
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <SearchInput
                search={search}
                onSearchChange={onSearchChange}
                label="Search audit log"
                placeholder="Search activity, summary, or user..."
                className="w-full xl:max-w-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
                <Select
                    items={CATEGORY_ITEMS}
                    value={category}
                    onValueChange={(value) =>
                        onCategoryChange(
                            (value ?? "all") as AuditCategory | "all",
                        )
                    }
                >
                    <SelectTrigger
                        className="w-full sm:w-40"
                        aria-label="Filter by category"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {CATEGORY_ITEMS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select
                    items={actionItems}
                    value={action}
                    onValueChange={(value) =>
                        onActionChange((value ?? "all") as AuditAction | "all")
                    }
                >
                    <SelectTrigger
                        className="w-full sm:w-48"
                        aria-label="Filter by action"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {actionItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select
                    items={RANGE_ITEMS}
                    value={range}
                    onValueChange={(value) =>
                        onRangeChange((value ?? "all") as AuditDateRange)
                    }
                >
                    <SelectTrigger
                        className="w-full sm:w-36"
                        aria-label="Filter by date range"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {RANGE_ITEMS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {hasFilters && (
                    <Button type="button" variant="ghost" onClick={onClear}>
                        Clear filters
                    </Button>
                )}
            </div>
        </div>
    );
}
