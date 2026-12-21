import { LOW_STOCK_THRESHOLD } from "@/features/catalog/constants";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";

type ProductStockStatusProps = {
    stocks: number;
};

export default function ProductStockStatus({
    stocks,
}: ProductStockStatusProps) {
    const soldOut = stocks <= 0;
    const lowStock = !soldOut && stocks <= LOW_STOCK_THRESHOLD;
    const status = soldOut
        ? {
              label: "Out of stock",
              dot: "bg-destructive",
              text: "text-destructive",
              pill: "bg-destructive",
          }
        : lowStock
          ? {
                label: `Only ${stocks} left`,
                dot: "bg-secondary",
                text: "text-secondary-foreground",
                pill: "bg-secondary/60",
            }
          : {
                label: "In stock",
                dot: "bg-primary",
                text: "text-primary",
                pill: "bg-primary/60",
            };

    return (
        <Badge className={cn(status.pill)}>
            <span className={cn("size-2 rounded-full bg-white")} aria-hidden />
            {status.label}
        </Badge>
        // <span
        //     className={cn(
        //         "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
        //         status.text,
        //         status.pill,
        //     )}
        // >
        // <span
        //     className={cn("size-2 rounded-full", status.dot)}
        //     aria-hidden
        // />
        // </span>
    );
}
