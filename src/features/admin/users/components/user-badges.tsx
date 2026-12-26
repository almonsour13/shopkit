import { Badge } from "@/shared/components/ui/badge";
import { Ban, CircleCheck } from "lucide-react";

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
    return isActive ? (
        <Badge variant="secondary" className="text-foreground">
            <CircleCheck className="size-3" aria-hidden />
            Active
        </Badge>
    ) : (
        <Badge variant="destructive">
            <Ban className="size-3" aria-hidden />
            Deactivated
        </Badge>
    );
}
