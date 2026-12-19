import type { InventoryFilter } from "@/features/admin/inventory/types";
import type { MovementTypeFilter } from "@/features/admin/inventory/hooks/use-admin-stock-movements";

export type InventoryListFilters = {
    filter: InventoryFilter;
    search: string;
    page: number;
    pageSize: number;
};

export type StockMovementFilters = {
    type: MovementTypeFilter;
    search: string;
    page: number;
    pageSize: number;
};

export const inventoryKeys = {
    all: ["products"] as const,
    summary: () => [...inventoryKeys.all, "inventory", "summary"] as const,
    intelligence: () =>
        [...inventoryKeys.all, "inventory", "intelligence"] as const,
    list: (filters: InventoryListFilters) =>
        [...inventoryKeys.all, "inventory", filters] as const,
    movements: (filters: StockMovementFilters) =>
        [...inventoryKeys.all, "movements", filters] as const,
    movementsSummary: () =>
        [...inventoryKeys.all, "movements", "summary"] as const,
};
