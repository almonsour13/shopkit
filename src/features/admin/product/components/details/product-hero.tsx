// product-hero.tsx
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import type { AdminProduct } from "@/shared/types";
import { Star } from "lucide-react";
import { STATUS_LABELS, STATUS_STYLES } from "@/features/admin/product/constants";

type ProductHeroProps = {
    product: AdminProduct;
};

export default function ProductHero({ product }: ProductHeroProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
                {product.category?.name && (
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {product.category.name}
                    </p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h2 className="break-words text-3xl font-semibold tracking-tight">
                        {product.name}
                    </h2>
                    <div className="flex items-center gap-2">
                        <Badge
                            variant="outline"
                            className={STATUS_STYLES[product.status]}
                        >
                            {STATUS_LABELS[product.status]}
                        </Badge>
                        {product.featured && (
                            <Badge variant="secondary">
                                <Star
                                    className="size-3 fill-current"
                                    aria-hidden
                                />
                                Featured
                            </Badge>
                        )}
                    </div>
                </div>
            </div>

            <p
                className={cn(
                    "max-w-prose whitespace-pre-line break-words text-sm leading-relaxed",
                    product.description
                        ? "text-foreground/80"
                        : "text-muted-foreground",
                )}
            >
                {product.description || "No description."}
            </p>
        </div>
    );
}
