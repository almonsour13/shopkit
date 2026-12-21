// Single source of truth for what an admin account can do. The Permission and
// Role rows seeded by the migration and prisma/seed.ts mirror this catalog.

export const PERMISSIONS = [
    {
        key: "dashboard.view",
        group: "Overview",
        label: "View dashboard",
        description: "See today's tasks, sales metrics, and recent activity.",
    },
    {
        key: "reports.view",
        group: "Overview",
        label: "View reports",
        description: "Open sales, profit, and inventory reports.",
    },
    {
        key: "orders.view",
        group: "Selling",
        label: "View orders",
        description: "Browse online orders and open their details.",
    },
    {
        key: "orders.manage",
        group: "Selling",
        label: "Manage orders",
        description: "Approve, reject, complete, void, and edit orders.",
    },
    {
        key: "pos.use",
        group: "Selling",
        label: "Use the POS",
        description: "Record in-store sales.",
    },
    {
        key: "sales.view",
        group: "Selling",
        label: "View sales",
        description: "Browse completed sales and their details.",
    },
    {
        key: "sales.manage",
        group: "Selling",
        label: "Manage sales",
        description: "Void or return a completed sale.",
    },
    {
        key: "products.view",
        group: "Catalog",
        label: "View products",
        description: "Browse products, pricing, and details.",
    },
    {
        key: "products.manage",
        group: "Catalog",
        label: "Manage products",
        description: "Create, edit, archive, and upload product images.",
    },
    {
        key: "categories.view",
        group: "Catalog",
        label: "View categories",
        description: "Browse product categories.",
    },
    {
        key: "categories.manage",
        group: "Catalog",
        label: "Manage categories",
        description: "Add, rename, and remove categories.",
    },
    {
        key: "inventory.view",
        group: "Catalog",
        label: "View inventory",
        description: "Check stock levels and stock movements.",
    },
    {
        key: "inventory.manage",
        group: "Catalog",
        label: "Manage inventory",
        description: "Add stock and record stock counts.",
    },
    {
        key: "users.view",
        group: "Access",
        label: "View users",
        description: "See admin accounts, their roles, and activity.",
    },
    {
        key: "users.manage",
        group: "Access",
        label: "Manage users",
        description:
            "Create, edit, deactivate, and reset passwords for admin accounts.",
    },
    {
        key: "roles.view",
        group: "Access",
        label: "View roles",
        description: "See roles and the permissions each one grants.",
    },
    {
        key: "roles.manage",
        group: "Access",
        label: "Manage roles",
        description: "Create and edit roles and their permissions.",
    },
    {
        key: "audit.view",
        group: "Access",
        label: "View audit log",
        description:
            "Review who changed users, roles, orders, stock, and catalog settings.",
    },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export type PermissionDefinition = {
    key: PermissionKey;
    group: string;
    label: string;
    description: string;
};

export const ALL_PERMISSION_KEYS: PermissionKey[] = PERMISSIONS.map(
    (permission) => permission.key,
);

const PERMISSION_KEY_SET = new Set<string>(ALL_PERMISSION_KEYS);

export const isPermissionKey = (value: string): value is PermissionKey =>
    PERMISSION_KEY_SET.has(value);

export const PERMISSION_GROUPS = PERMISSIONS.reduce<
    { group: string; permissions: PermissionDefinition[] }[]
>((groups, permission) => {
    const group = groups.find((entry) => entry.group === permission.group);
    if (group) group.permissions.push(permission);
    else
        groups.push({
            group: permission.group,
            permissions: [permission],
        });
    return groups;
}, []);

export const getPermissionLabel = (key: string): string =>
    PERMISSIONS.find((permission) => permission.key === key)?.label ?? key;

export const SUPER_ADMIN_ROLE_SLUG = "super-admin";

export const SYSTEM_ROLES = [
    {
        slug: SUPER_ADMIN_ROLE_SLUG,
        name: "Super Admin",
        description:
            "Full access to every section, including users, roles, and settings.",
        dataScopes: { sales: "ALL" },
        permissions: ALL_PERMISSION_KEYS,
    },
    {
        slug: "manager",
        name: "Manager",
        description:
            "Runs the day-to-day store: orders, sales, catalog, inventory, and reports.",
        dataScopes: { sales: "ALL" },
        permissions: ALL_PERMISSION_KEYS.filter(
            (key) =>
                !key.startsWith("users.") &&
                !key.startsWith("roles.") &&
                !key.startsWith("audit."),
        ),
    },
    {
        slug: "cashier",
        name: "Cashier",
        description:
            "Handles the POS, checks orders and sales, and browses the catalog.",
        dataScopes: { sales: "OWN" },
        permissions: [
            "dashboard.view",
            "orders.view",
            "pos.use",
            "sales.view",
            "products.view",
            "categories.view",
        ],
    },
    {
        slug: "stock-keeper",
        name: "Stock Keeper",
        description:
            "Looks after stock levels, product details, and stock movements.",
        dataScopes: { sales: "OWN" },
        permissions: [
            "dashboard.view",
            "products.view",
            "categories.view",
            "inventory.view",
            "inventory.manage",
        ],
    },
] as const satisfies readonly {
    slug: string;
    name: string;
    description: string;
    dataScopes: { sales: "ALL" | "OWN" | "NONE" };
    permissions: readonly PermissionKey[];
}[];

// "Manage" implies "view" for the same section, so a custom role only needs
// the higher permission to reach both the list and the write actions.
export function hasPermission(
    granted: readonly string[] | null | undefined,
    required: PermissionKey,
): boolean {
    if (!granted?.length) return false;
    if (granted.includes(required)) return true;
    if (!required.endsWith(".view")) return false;

    const manageKey = `${required.slice(0, -".view".length)}.manage`;
    return granted.includes(manageKey);
}

// Returns only known keys, adds the implied "view" permissions, and keeps the
// catalog order so UIs render them consistently.
export function normalizePermissions(
    granted: readonly string[] | null | undefined,
): PermissionKey[] {
    if (!granted?.length) return [];

    const set = new Set<PermissionKey>();
    for (const key of granted) {
        if (!isPermissionKey(key)) continue;
        set.add(key);
        if (key.endsWith(".manage")) {
            const viewKey = `${key.slice(0, -".manage".length)}.view`;
            if (isPermissionKey(viewKey)) set.add(viewKey);
        }
    }

    return ALL_PERMISSION_KEYS.filter((key) => set.has(key));
}

// Shown by API routes when an authenticated admin lacks a permission.
export const PERMISSION_DENIED_MESSAGE =
    "You don't have permission to do that. Ask a super admin if you need access.";
