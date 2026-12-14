import { cn } from "cn";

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
