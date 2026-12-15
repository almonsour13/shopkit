import { type ProductStatus } from "@/shared/types";

export const STATUS_LABELS: Record<ProductStatus, string> = {
    ACTIVE: "Active",
    DRAFT: "Draft",
    ARCHIVED: "Archived",
};

export const STATUS_STYLES: Record<ProductStatus, string> = {
    ACTIVE: "border-primary/40 bg-primary/10 text-primary",
    DRAFT: "border-secondary/40 bg-secondary/40 text-secondary-foreground",
    ARCHIVED: "border-transparent bg-muted text-muted-foreground",
};
