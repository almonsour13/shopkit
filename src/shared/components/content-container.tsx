import { cn } from "cn";

export default function ContentContainer({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("container mx-auto w-full", className)}>
            {children}
        </div>
    );
}
