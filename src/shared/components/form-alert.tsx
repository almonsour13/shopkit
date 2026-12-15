import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type FormAlertProps = {
    as?: "div" | "p";
    children: ReactNode;
    className?: string;
    icon?: ReactNode;
};

// Usage: <FormAlert>Check the highlighted fields.</FormAlert>.
export function FormAlert({
    as = "div",
    children,
    className,
    icon,
}: FormAlertProps) {
    const Element = as;

    return (
        <Element role="alert" className={cn(className)}>
            {icon}
            {children}
        </Element>
    );
}
