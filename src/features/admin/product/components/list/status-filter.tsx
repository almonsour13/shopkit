import { STATUS_LABELS } from "@/features/admin/product/constants";
import { PRODUCT_STATUSES } from "@/features/admin/product/schema";
import {
    FilterDropdown,
    type FilterItem,
} from "@/shared/components/filter-dropdown";

export type StatusFilterValue = "ALL" | (typeof PRODUCT_STATUSES)[number];

const ITEMS: FilterItem<StatusFilterValue>[] = [
    { value: "ALL", label: "All statuses" },
    ...PRODUCT_STATUSES.map((status) => ({
        value: status,
        label: STATUS_LABELS[status],
    })),
];

export default function StatusFilter({
    value,
    onChange,
}: {
    value: StatusFilterValue;
    onChange: (value: StatusFilterValue) => void;
}) {
    return (
        <FilterDropdown
            label="Filter by status"
            value={value}
            items={ITEMS}
            onChange={onChange}
            className="w-fit sm:min-w-24"
        />
    );
}
