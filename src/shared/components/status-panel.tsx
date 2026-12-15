import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { IconBadge } from "@/shared/components/icon-badge";
import { cn } from "@/shared/lib/utils";

type StatusPanelProps = {
    icon: LucideIcon;
    title: ReactNode;
    description: ReactNode;
    children?: ReactNode;
    tone?: "muted" | "destructive";
    variant?: "panel" | "plain";
    className?: string;
};

// Usage: <StatusPanel icon={PackageSearch} title="No results" description="Try another filter." />
export function StatusPanel({
    icon,
    title,
    description,
    children,
    tone = "muted",
    variant = "panel",
    className,
}: StatusPanelProps) {
    return (
        <div
            role={tone === "destructive" ? "alert" : undefined}
            className={cn(
                "flex flex-col items-center gap-4 text-center",
                variant === "panel" &&
                    "rounded-xl border border-dashed px-6 py-16",
                variant === "plain" && "py-16",
                className,
            )}
        >
            <IconBadge
                icon={icon}
                size="lg"
                tone="muted"
                className={
                    tone === "destructive"
                        ? "bg-destructive/10 text-destructive"
                        : undefined
                }
            />
            <div className="flex max-w-md flex-col gap-1">
                <p className="text-lg font-semibold">{title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </div>
            {children}
        </div>
    );
}
