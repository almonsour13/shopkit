import {
    Boxes,
    LayoutDashboard,
    Package,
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
    { label: "Orders", href: "/admin/orders", icon: Boxes },
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Account", href: "/admin/account", icon: Settings },
];
