import { cn } from "@/shared/lib/utils";
import { forwardRef } from "react";

type SectionProps = React.ComponentPropsWithoutRef<"section">;

export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
    { children, className, ...props },
    ref,
) {
    return (
        <section
            ref={ref}
            className={cn("pt-16 md:pt-24 px-2 md:px-4", className)}
            {...props}
        >
            {children}
        </section>
    );
});

Section.displayName = "Section";
