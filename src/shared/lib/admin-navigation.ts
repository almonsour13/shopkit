import {
    ChartNoAxesCombined,
    ClipboardList,
    LayoutDashboard,
    ListTree,
    Package,
    ReceiptText,
    ScrollText,
    Settings,
    ShoppingCart,
    Users,
    Warehouse,
    type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    /** Heading shown above the item in the sidebar. Items with the same group sit together. */
    group: string;
    /** Shows a count next to the label, for work that is waiting. */
    badge?: "pendingOrders";
    /** Shown at the top of the page content for this route. */
    description?: string;
    exact?: boolean;
    /** Hidden from the storefront admin banner; still shown in the admin sidebar. */
    hideInStoreBanner?: boolean;
    /** Collapses the desktop sidebar when the item is selected. */
    collapsesSidebar?: boolean;
};

// Grouped by what the admin is doing: looking at the business, selling,
// managing what is sold, or managing access. Every item has its own icon.
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
    {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        group: "Overview",
        exact: true,
        description:
            "Today's to-do list: orders waiting for review, products to restock and recent activity.",
    },
    {
        label: "Reports",
        href: "/admin/reports",
        icon: ChartNoAxesCombined,
        group: "Overview",
        description:
            "How the business performed over the dates you choose. For today's tasks, use the Dashboard.",
    },
    {
        label: "Orders",
        href: "/admin/orders",
        icon: ClipboardList,
        group: "Selling",
        badge: "pendingOrders",
        description:
            "Orders from your online store. Review pending orders, approve or reject them, and follow each one to completion.",
    },
    {
        label: "POS",
        href: "/admin/pos",
        icon: ShoppingCart,
        group: "Selling",
        exact: true,
        hideInStoreBanner: true,
        collapsesSidebar: true,
        description:
            "Record an in-store sale. It is completed right away and the stock is deducted.",
    },
    {
        label: "Sales",
        href: "/admin/sales",
        icon: ReceiptText,
        group: "Selling",
        description:
            "Completed sales and the revenue they brought in. Void or return a sale here if something went wrong.",
    },
    {
        label: "Products",
        href: "/admin/products",
        icon: Package,
        group: "Catalog",
        description:
            "Manage your product catalog, pricing, visibility, and stock details.",
    },
    {
        label: "Categories",
        href: "/admin/categories",
        icon: ListTree,
        group: "Catalog",
        description:
            "Organize products into clear groups and jump straight to the products in each category.",
    },
    {
        label: "Inventory",
        href: "/admin/inventory",
        icon: Warehouse,
        group: "Catalog",
        description:
            "Check stock levels, see what needs restocking, and add stock.",
    },
    {
        label: "Users",
        href: "/admin/users",
        icon: Users,
        group: "Access",
        description:
            "Admin accounts that can sign in. Create accounts and deactivate people who no longer need access.",
    },
    {
        label: "Audit log",
        href: "/admin/audit-log",
        icon: ScrollText,
        group: "Access",
        description:
            "Trace who changed users, orders, stock, and catalog settings — and when.",
    },
    {
        label: "Account",
        href: "/admin/account",
        icon: Settings,
        group: "Settings",
        description: "Manage your admin profile and password settings.",
    },
];

export const ADMIN_NAV_GROUPS = ADMIN_NAV_ITEMS.reduce<
    { label: string; items: AdminNavItem[] }[]
>((groups, item) => {
    const group = groups.find((entry) => entry.label === item.group);
    if (group) group.items.push(item);
    else groups.push({ label: item.group, items: [item] });
    return groups;
}, []);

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
        "Every stock addition, sale, return and adjustment, newest first.",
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
        return "Change the items or customer details of this pending order. Items already on it keep their original price.";
    }
    if (/^\/admin\/orders\/[^/]+$/.test(normalizedPath)) {
        return "Review the items and customer details, then approve, reject or complete the order. Stock is only deducted when you approve it.";
    }
    if (/^\/admin\/sales\/[^/]+$/.test(normalizedPath)) {
        return "Review the sale, its items, and the actions available for it.";
    }
    return undefined;
};
