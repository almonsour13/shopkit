export const salesKeys = {
    all: ["sales"] as const,
    lists: () => [...salesKeys.all, "list"] as const,
    list: (filters: { search: string; page: number; limit: number }) =>
        [...salesKeys.lists(), filters] as const,
    details: () => [...salesKeys.all, "detail"] as const,
    detail: (number: string | number) =>
        [...salesKeys.details(), number] as const,
};
