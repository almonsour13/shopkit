import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type StatBlockProps = {
    label: ReactNode;
    value: ReactNode;
    detail: ReactNode;
    icon?: LucideIcon;
    href?: string;
    tone?: "default" | "warning" | "destructive";
    className?: string;
};

// Usage: <StatBlock label="Orders" value={12} detail="3 pending" />
export function StatBlock({
    label,
    value,
    detail,
    icon: Icon,
    href,
    tone = "default",
    className,
}: StatBlockProps) {
    const toneClasses = {
        default: {
            card: "",
            value: "",
            detail: "",
        },
        warning: {
            card: "",
            // card: "border-secondary/40",
            value: "text-secondary",
            detail: "text-secondary",
        },
        destructive: {
            card: "",
            // card: "border-destructive/40",
            value: "text-destructive",
            detail: "text-destructive",
        },
    }[tone];

    const card = (
        <Card
            className={cn(
                "group h-full gap-3 transition-colors py-3 lg:py-4",
                toneClasses.card,
                href && "hover:bg-muted/60",
                className,
            )}
        >
            <CardHeader className=" px-3 lg:px-4">
                <div className="flex items-center justify-between gap-2">
                    <CardDescription className="text-xs font-medium uppercase tracking-wide">
                        {label}
                    </CardDescription>
                    {Icon ? (
                        <Icon
                            className="size-4 text-muted-foreground"
                            aria-hidden
                        />
                    ) : null}
                </div>
                <CardTitle
                    className={cn(
                        "text-xl sm:text-2xl font-semibold tabular-nums tracking-tight md:text-3xl",
                        toneClasses.value,
                    )}
                >
                    {value}
                </CardTitle>
                <CardDescription
                    className={cn(
                        "flex items-center justify-between gap-2 text-xs",
                        toneClasses.detail,
                    )}
                >
                    <span className="line-clamp-1">{detail}</span>
                    {href ? (
                        <ChevronRight
                            className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                            aria-hidden
                        />
                    ) : null}
                </CardDescription>
            </CardHeader>
        </Card>
    );

    return href ? (
        <Link
            href={href}
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
            {card}
        </Link>
    ) : (
        card
    );
}
