export type SalesListFilters = {
    search: string;
    page: number;
    limit: number;
    source: "ALL" | "ONLINE" | "WALK_IN";
    includeVoided: boolean;
    from: string; // ISO timestamp, "" = no lower bound
    to: string; // ISO timestamp, "" = no upper bound
};

export const salesKeys = {
    all: ["sales"] as const,
    lists: () => [...salesKeys.all, "list"] as const,
    list: (filters: SalesListFilters) =>
        [...salesKeys.lists(), filters] as const,
    details: () => [...salesKeys.all, "detail"] as const,
    detail: (number: string | number) =>
        [...salesKeys.details(), number] as const,
};
