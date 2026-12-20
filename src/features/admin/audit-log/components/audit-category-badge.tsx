import {
    getAuditCategoryLabel,
    type AuditCategory,
} from "@/features/admin/audit-log/constants";
import { Badge } from "@/shared/components/ui/badge";
import {
    ClipboardList,
    Package,
    ReceiptText,
    ShieldCheck,
    Warehouse,
    type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<AuditCategory, LucideIcon> = {
    access: ShieldCheck,
    orders: ClipboardList,
    sales: ReceiptText,
    catalog: Package,
    inventory: Warehouse,
};

type AuditCategoryBadgeProps = {
    category: AuditCategory;
    className?: string;
};

export default function AuditCategoryBadge({
    category,
    className,
}: AuditCategoryBadgeProps) {
    const Icon = CATEGORY_ICONS[category];

    return (
        <Badge variant="outline" className={className}>
            <Icon className="size-3" aria-hidden />
            {getAuditCategoryLabel(category)}
        </Badge>
    );
}
