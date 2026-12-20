export const adminRoleKeys = {
    all: () => ["admin", "roles"] as const,
    list: () => [...adminRoleKeys.all(), "list"] as const,
};
