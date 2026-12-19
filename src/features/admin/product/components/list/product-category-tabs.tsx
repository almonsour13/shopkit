"use client";

import { useAdminCategories } from "@/features/admin/category";
import { UNCATEGORIZED_FILTER } from "@/features/admin/product/constants";
import { CategoryTabsView } from "@/features/catalog";

// The storefront list only counts active products, so the admin uses its own:
// the numbers here match what the table shows, and "Uncategorized" finds the
// products left behind when a category is deleted.
export default function ProductCategoryTabs({
    value,
    onChange,
}: {
    value: string;
    onChange: (slug: string) => void;
}) {
    const { data, isPending } = useAdminCategories();

    return (
        <CategoryTabsView
            categories={data}
            isPending={isPending}
            value={value}
            onChange={onChange}
            extraOptions={[{ value: UNCATEGORIZED_FILTER, label: "Uncategorized" }]}
        />
    );
}
