import { cn } from "@/shared/lib/utils";
import { type ComponentProps } from "react";

export default function AdminPage({
    className,
    ...props
}: ComponentProps<"section">) {
    return (
        <section
            className={cn("flex min-h-0 flex-1 flex-col", className)}
            {...props}
        />
    );
}
