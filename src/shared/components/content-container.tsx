import { cn } from "@/shared/lib/utils";

type ContentContainerProps = {
    children: React.ReactNode;
    className?: string;
};

export function ContentContainer({
    children,
    className,
}: ContentContainerProps) {
    return (
        <div className={cn("mx-auto w-full max-w-7xl px-4", className)}>
            {children}
        </div>
    );
}
