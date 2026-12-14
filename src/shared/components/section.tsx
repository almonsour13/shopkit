import { cn } from "@/shared/lib/utils";
import { forwardRef } from "react";

type SectionProps = React.ComponentPropsWithoutRef<"section">;

const Section = forwardRef<HTMLElement, SectionProps>(function Section(
    { children, className, ...props },
    ref,
) {
    return (
        <section
            ref={ref}
            className={cn("px-2 pt-16 md:pt-24", className)}
            {...props}
        >
            {children}
        </section>
    );
});

Section.displayName = "Section";

export default Section;
