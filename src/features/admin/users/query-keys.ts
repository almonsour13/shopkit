export const adminUserKeys = {
    all: () => ["admin", "users"] as const,
    list: () => [...adminUserKeys.all(), "list"] as const,
    detail: (id: string) => [...adminUserKeys.all(), "detail", id] as const,
};
