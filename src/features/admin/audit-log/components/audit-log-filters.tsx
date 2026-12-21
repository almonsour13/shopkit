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
import {
    FilterDropdown,
    type FilterItem,
} from "@/shared/components/filter-dropdown";
import { Button } from "@/shared/components/ui/button";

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

const CATEGORY_ITEMS: FilterItem<AuditCategory | "all">[] = [
    { value: "all", label: "All categories" },
    ...AUDIT_CATEGORIES,
];

const RANGE_ITEMS: FilterItem<AuditDateRange>[] = [...AUDIT_DATE_RANGES];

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
    const actionItems: FilterItem<AuditAction | "all">[] = [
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
                    onChange={onCategoryChange}
                    align="end"
                />

                <FilterDropdown
                    label="Filter by action"
                    value={action}
                    items={actionItems}
                    onChange={onActionChange}
                    align="end"
                    className="sm:min-w-48"
                />

                <FilterDropdown
                    label="Filter by date range"
                    value={range}
                    items={RANGE_ITEMS}
                    onChange={onRangeChange}
                    align="end"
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
