import { getInitials } from "@/shared/lib/initials";
import { cn } from "@/shared/lib/utils";

type UserAvatarProps = {
    name: string;
    active?: boolean;
    className?: string;
};

export default function UserAvatar({
    name,
    active = true,
    className,
}: UserAvatarProps) {
    return (
        <span
            className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold uppercase",
                active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                className,
            )}
            aria-hidden
        >
            {getInitials(name, "?")}
        </span>
    );
}
