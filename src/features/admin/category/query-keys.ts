import { categoryKeys } from "@/shared/lib/query-keys/category-keys";

export const adminCategoryKeys = {
    all: () => [...categoryKeys.all, "admin"] as const,
    list: () => [...adminCategoryKeys.all(), "list"] as const,
};
