"use client";

import {
    PRODUCT_SORT_OPTIONS,
    parseProductSort,
    type ProductSort,
} from "@/features/catalog/constants";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";

type ProductSortSelectProps = {
    value: ProductSort;
    onChange: (value: ProductSort) => void;
};

const ITEMS = PRODUCT_SORT_OPTIONS.map(({ value, label }) => ({
    value,
    label,
}));

export default function ProductSortSelect({
    value,
    onChange,
}: ProductSortSelectProps) {
    return (
        <Select
            items={ITEMS}
            value={value}
            onValueChange={(next) => onChange(parseProductSort(next))}
        >
            <SelectTrigger
                aria-label="Sort products"
                className="h-11 w-full md:w-52"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
