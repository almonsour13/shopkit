import {
    Boxes,
    ChartNoAxesCombined,
    LayoutDashboard,
    ListTree,
    Package,
    ReceiptText,
    Settings,
    ShoppingCart,
    type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
    /** Hidden from the storefront admin banner; still shown in the admin sidebar. */
    hideInStoreBanner?: boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    {
        label: "POS",
        href: "/admin/pos",
        icon: ShoppingCart,
        exact: true,
        hideInStoreBanner: true,
    },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: ListTree },
    { label: "Orders", href: "/admin/orders", icon: Boxes },
    { label: "Sales", href: "/admin/sales", icon: ReceiptText },
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Reports", href: "/admin/reports", icon: ChartNoAxesCombined },
    { label: "Account", href: "/admin/account", icon: Settings },
];

/** Nav items shown in the storefront admin banner. */
export const STORE_BANNER_NAV_ITEMS = ADMIN_NAV_ITEMS.filter(
    (item) => !item.hideInStoreBanner,
);

export const isAdminNavItemActive = (
    pathname: string,
    item: AdminNavItem,
): boolean => {
    if (item.exact) return pathname === item.href;

    // An exact item owns its path, so a parent section (e.g. Orders) does not
    // also light up on a nested route that has its own nav entry (e.g. POS).
    const ownedByExactItem = ADMIN_NAV_ITEMS.some(
        (candidate) => candidate.exact && pathname === candidate.href,
    );
    if (ownedByExactItem) return false;

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
};
