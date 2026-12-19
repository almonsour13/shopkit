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
    /** Shown at the top of the page content for this route. */
    description?: string;
    exact?: boolean;
    /** Hidden from the storefront admin banner; still shown in the admin sidebar. */
    hideInStoreBanner?: boolean;
    /** Collapses the desktop sidebar when the item is selected. */
    collapsesSidebar?: boolean;
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
    {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        exact: true,
        description:
            "View sales performance, recent orders, and inventory activity at a glance.",
    },
    {
        label: "POS",
        href: "/admin/pos",
        icon: ShoppingCart,
        exact: true,
        hideInStoreBanner: true,
        collapsesSidebar: true,
        description:
            "Ring up an in-store sale by selecting products, entering customer details, and taking payment.",
    },
    {
        label: "Products",
        href: "/admin/products",
        icon: Package,
        description:
            "Manage your product catalog, pricing, visibility, and stock details.",
    },
    {
        label: "Categories",
        href: "/admin/categories",
        icon: ListTree,
        description:
            "Organize products into clear groups and jump straight to the products in each category.",
    },
    {
        label: "Orders",
        href: "/admin/orders",
        icon: Boxes,
        description:
            "Review and manage customer orders across their current statuses.",
    },
    {
        label: "Sales",
        href: "/admin/sales",
        icon: ReceiptText,
        description: "Review completed sales and the revenue they generated.",
    },
    {
        label: "Inventory",
        href: "/admin/inventory",
        icon: Boxes,
        description:
            "Monitor stock levels and review recent inventory activity.",
    },
    {
        label: "Reports",
        href: "/admin/reports",
        icon: ChartNoAxesCombined,
    },
    {
        label: "Account",
        href: "/admin/account",
        icon: Settings,
        description: "Manage your admin profile and password settings.",
    },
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

const ADMIN_SUB_PAGE_DESCRIPTIONS: Record<string, string> = {
    "/admin/products/new":
        "Create a product and set its details, pricing, images, and inventory.",
    "/admin/inventory/movements":
        "Review stock additions, deductions, and adjustments across products.",
};

export const getAdminPageDescription = (
    pathname: string,
): string | undefined => {
    const normalizedPath = pathname.replace(/\/$/, "") || "/";
    const navDescription = ADMIN_NAV_ITEMS.find(
        (item) => item.href === normalizedPath,
    )?.description;

    if (navDescription) return navDescription;

    const subPageDescription = ADMIN_SUB_PAGE_DESCRIPTIONS[normalizedPath];

    if (subPageDescription) return subPageDescription;
    if (/^\/admin\/products\/[^/]+\/edit$/.test(normalizedPath)) {
        return "Update product details, pricing, images, and inventory settings.";
    }
    if (/^\/admin\/products\/[^/]+$/.test(normalizedPath)) {
        return "Review product information, pricing, and inventory details.";
    }
    if (/^\/admin\/orders\/[^/]+\/edit$/.test(normalizedPath)) {
        return "Update items, customer details, and notes for a pending order.";
    }
    if (/^\/admin\/orders\/[^/]+$/.test(normalizedPath)) {
        return "Review order items, customer details, payment status, and fulfillment information.";
    }
    if (/^\/admin\/sales\/[^/]+$/.test(normalizedPath)) {
        return "Review the items, totals, and payment details for this sale.";
    }

    return undefined;
};
