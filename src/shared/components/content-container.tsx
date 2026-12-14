import { cn } from "@/shared/lib/utils";

type ContentContainerProps = {
    children: React.ReactNode;
    className?: string;
};

export default function ContentContainer({
    children,
    className,
}: ContentContainerProps) {
    return (
        <div className={cn("container mx-auto w-full", className)}>
            {children}
        </div>
    );
}
