"use client";

import type { InventoryFilter, InventoryItem } from "@/features/admin/inventory/types";
import { downloadCsv } from "@/shared/lib/download-csv";
import { api, errorMessage } from "@/shared/lib/api";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

const EXPORT_PAGE_SIZE = 100;

const INVENTORY_HEADERS = [
    "Product",
    "Variant",
    "SKU",
    "Category",
    "Status",
    "Stock",
    "Low stock threshold",
];

type InventoryResponse = {
    data: InventoryItem[];
    meta: { page: number; pageSize: number; total: number; totalPages: number };
};

type InventoryExportFilters = {
    filter: InventoryFilter;
    search: string;
};

async function exportInventory(filters: InventoryExportFilters) {
    const products: InventoryItem[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
        const { data } = await api.get<InventoryResponse>("/api/admin/inventory", {
            params: {
                filter: filters.filter,
                search: filters.search.trim() || undefined,
                page,
                pageSize: EXPORT_PAGE_SIZE,
            },
        });

        products.push(...data.data);
        totalPages = data.meta.totalPages;
        page += 1;
    }

    if (products.length === 0) return 0;

    downloadCsv(
        "inventory",
        INVENTORY_HEADERS,
        products.map((product) => [
            product.name,
            product.variantLabel,
            product.sku,
            product.category?.name ?? "",
            product.status,
            product.stocks,
            product.lowStockAt,
        ]),
    );

    return products.length;
}

export function useExportAdminInventory() {
    return useMutation({
        mutationFn: exportInventory,
        onSuccess: (count) => {
            if (count === 0) {
                toast.info("No products match the current filters.");
                return;
            }

            toast.success(`Exported ${count} products.`);
        },
        onError: (error) => toast.error(errorMessage(error)),
    });
}
