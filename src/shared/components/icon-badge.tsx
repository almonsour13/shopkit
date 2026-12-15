import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type IconBadgeProps = {
    icon: LucideIcon;
    size?: "sm" | "md" | "lg";
    shape?: "circle" | "rounded";
    tone?: "soft" | "solid" | "muted" | "destructive";
    className?: string;
    iconClassName?: string;
};

// Usage: <IconBadge icon={MapPin} tone="soft" />
export function IconBadge({
    icon: Icon,
    size = "md",
    shape = "circle",
    tone = "soft",
    className,
    iconClassName,
}: IconBadgeProps) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 items-center justify-center",
                size === "sm" && "size-8",
                size === "md" && "size-10",
                size === "lg" && "size-14",
                shape === "circle" ? "rounded-full" : "rounded-xl",
                tone === "soft" && "bg-primary/10 text-primary",
                tone === "solid" && "bg-primary text-primary-foreground",
                tone === "muted" && "bg-muted text-muted-foreground",
                tone === "destructive" && "bg-destructive/10 text-destructive",
                className,
            )}
        >
            <Icon
                className={cn(
                    size === "sm" && "size-4",
                    size === "md" && "size-5",
                    size === "lg" && "size-6",
                    iconClassName,
                )}
            />
        </span>
    );
}
