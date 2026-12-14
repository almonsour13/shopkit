import { type ProductStatus } from "@/shared/types";

export const STATUS_LABELS: Record<ProductStatus, string> = {
    ACTIVE: "Active",
    DRAFT: "Draft",
    ARCHIVED: "Archived",
};

export const STATUS_STYLES: Record<ProductStatus, string> = {
    ACTIVE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    DRAFT: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    ARCHIVED: "border-transparent bg-muted text-muted-foreground",
};
