import {
    Boxes,
    ChartNoAxesCombined,
    LayoutDashboard,
    ListTree,
    Package,
    ReceiptText,
    Settings,
    type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: ListTree },
    { label: "Orders", href: "/admin/orders", icon: Boxes },
    { label: "Sales", href: "/admin/sales", icon: ReceiptText },
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Reports", href: "/admin/reports", icon: ChartNoAxesCombined },
    { label: "Account", href: "/admin/account", icon: Settings },
];
