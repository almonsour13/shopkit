import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

type ProductGridProps = {
    children: ReactNode;
    className?: string;
    ariaBusy?: boolean;
    label?: string;
};

export function ProductGrid({
    children,
    className,
    ariaBusy,
    label,
}: ProductGridProps) {
    return (
        <div
            className={cn(
                "grid grid-cols-2 gap-x-2 md:gap-x-4 gap-y-4 sm:gap-y-8 md:grid-cols-4 lg:grid-cols-5",
                className,
            )}
            role={label ? "group" : undefined}
            aria-busy={ariaBusy}
            aria-label={label}
        >
            {children}
        </div>
    );
}
