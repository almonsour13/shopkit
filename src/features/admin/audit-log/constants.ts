export const AUDIT_CATEGORIES = [
    { value: "access", label: "Access" },
    { value: "orders", label: "Orders" },
    { value: "sales", label: "Sales" },
    { value: "catalog", label: "Catalog" },
    { value: "inventory", label: "Inventory" },
] as const;

export type AuditCategory = (typeof AUDIT_CATEGORIES)[number]["value"];

export const AUDIT_CATEGORY_VALUES = AUDIT_CATEGORIES.map(
    (category) => category.value,
) as [AuditCategory, ...AuditCategory[]];

export const AUDIT_ACTIONS = {
    "user.created": { label: "Created user", category: "access" },
    "user.updated": { label: "Updated user", category: "access" },
    "user.activated": { label: "Reactivated user", category: "access" },
    "user.deactivated": { label: "Deactivated user", category: "access" },
    "user.password_reset": { label: "Reset user password", category: "access" },
    "role.created": { label: "Created role", category: "access" },
    "role.updated": { label: "Updated role", category: "access" },
    "role.deleted": { label: "Deleted role", category: "access" },
    "order.approved": { label: "Approved order", category: "orders" },
    "order.rejected": { label: "Rejected order", category: "orders" },
    "order.completed": { label: "Completed order", category: "orders" },
    "order.cancelled": { label: "Cancelled order", category: "orders" },
    "order.edited": { label: "Edited order", category: "orders" },
    "sale.voided": { label: "Voided sale", category: "sales" },
    "sale.returned": { label: "Returned sale", category: "sales" },
    "product.created": { label: "Created product", category: "catalog" },
    "product.updated": { label: "Updated product", category: "catalog" },
    "category.created": { label: "Created category", category: "catalog" },
    "category.updated": { label: "Renamed category", category: "catalog" },
    "category.deleted": { label: "Deleted category", category: "catalog" },
    "inventory.restocked": { label: "Added stock", category: "inventory" },
    "inventory.counted": { label: "Recorded stock count", category: "inventory" },
} as const satisfies Record<string, { label: string; category: AuditCategory }>;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

export const AUDIT_ACTION_VALUES = Object.keys(AUDIT_ACTIONS) as [
    AuditAction,
    ...AuditAction[],
];

export const getAuditActionMeta = (
    action: string,
): { label: string; category: AuditCategory } =>
    AUDIT_ACTIONS[action as AuditAction] ?? { label: action, category: "access" };

export const getAuditCategoryLabel = (category: AuditCategory): string =>
    AUDIT_CATEGORIES.find((item) => item.value === category)?.label ?? category;

export const getAuditActionOptions = (category: AuditCategory | "all") =>
    (Object.entries(AUDIT_ACTIONS) as [AuditAction, { label: string; category: AuditCategory }][])
        .filter(([, meta]) => category === "all" || meta.category === category)
        .map(([value, meta]) => ({ value, label: meta.label }));

export const AUDIT_ACTION_ITEMS = getAuditActionOptions("all");

export const AUDIT_DATE_RANGES = [
    { value: "all", label: "All time" },
    { value: "today", label: "Today" },
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
] as const;

export type AuditDateRange = (typeof AUDIT_DATE_RANGES)[number]["value"];

export const AUDIT_DATE_RANGE_VALUES = AUDIT_DATE_RANGES.map(
    (range) => range.value,
) as [AuditDateRange, ...AuditDateRange[]];

// Presets are resolved in the viewer's timezone so "Today" matches what they see.
export function getAuditRangeStart(range: AuditDateRange, now = new Date()): string | null {
    if (range === "all") return null;
    if (range === "today") {
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);
        return start.toISOString();
    }
    const days = range === "7d" ? 7 : 30;
    return new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}
