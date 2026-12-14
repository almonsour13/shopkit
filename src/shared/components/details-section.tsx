import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import type { ReactNode } from "react";

export default function DetailsSection({
    title,
    action,
    className,
    children,
}: {
    title: string;
    action?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{title}</h3>
                {action}
            </div>
            <Card>
                <CardContent>{children}</CardContent>
            </Card>
        </section>
    );
}
