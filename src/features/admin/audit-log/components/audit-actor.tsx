import type { AuditLogActor } from "@/features/admin/audit-log/types";
import { getInitials } from "@/shared/lib/initials";
import { cn } from "@/shared/lib/utils";

type AuditActorProps = {
    actor: AuditLogActor;
    className?: string;
};

export default function AuditActor({ actor, className }: AuditActorProps) {
    return (
        <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
            <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
                aria-hidden
            >
                {getInitials(actor.name)}
            </span>
            <div className="min-w-0">
                <p className="truncate text-sm font-medium">{actor.name}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                    @{actor.username}
                </p>
            </div>
        </div>
    );
}
