import { type ProductStatus } from "@/shared/types";

/** Value of the category filter that means "products without a category". */
export const UNCATEGORIZED_FILTER = "_none";

export const STATUS_LABELS: Record<ProductStatus, string> = {
    ACTIVE: "Active",
    DRAFT: "Draft",
    ARCHIVED: "Archived",
};

export const STATUS_STYLES: Record<ProductStatus, string> = {
    ACTIVE: "border-primary/40 bg-primary",
    DRAFT: "border-secondary/40 bg-secondary",
    ARCHIVED: "border-transparent bg-muted",
};
