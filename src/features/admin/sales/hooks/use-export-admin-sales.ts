"use client";

import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import { SALE_STATE_LABELS } from "@/features/admin/sales/constants";
import type { AdminSale } from "@/features/admin/sales/types";
import type { SaleSourceFilter } from "@/features/admin/sales/hooks/use-admin-sales";
import { downloadCsv } from "@/shared/lib/download-csv";
import { api, errorMessage } from "@/shared/lib/api";
import type { Paginated } from "@/shared/types";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

const EXPORT_PAGE_SIZE = 100;

const SALES_HEADERS = [
    "Sale number",
    "Date sold",
    "Source",
    "Customer",
    "Items",
    "Total",
    "Cost",
    "Profit",
    "Status",
];

type SalesExportFilters = {
    search: string;
    source: SaleSourceFilter;
    includeVoided: boolean;
    from: string;
    to: string;
};

async function exportSales(filters: SalesExportFilters) {
    const sales: AdminSale[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
        const { data } = await api.get<Paginated<AdminSale>>("/api/admin/sales", {
            params: {
                search: filters.search.trim() || undefined,
                source: filters.source === "ALL" ? undefined : filters.source,
                includeVoided: filters.includeVoided || undefined,
                from: filters.from || undefined,
                to: filters.to || undefined,
                page,
                limit: EXPORT_PAGE_SIZE,
            },
        });

        sales.push(...data.items);
        totalPages = data.meta.totalPages;
        page += 1;
    }

    if (sales.length === 0) return 0;

    downloadCsv(
        "sales",
        SALES_HEADERS,
        sales.map((sale) => [
            sale.number,
            sale.completedAt ?? "",
            ORDER_SOURCE_LABELS[sale.source],
            sale.customerName ||
                (sale.source === "WALK_IN"
                    ? "Walk-in customer"
                    : "Online customer"),
            sale.itemCount,
            sale.total,
            sale.cost,
            sale.profit,
            SALE_STATE_LABELS[sale.saleState],
        ]),
    );

    return sales.length;
}

export function useExportAdminSales() {
    return useMutation({
        mutationFn: exportSales,
        onSuccess: (count) => {
            if (count === 0) {
                toast.info("No sales match the current filters.");
                return;
            }

            toast.success(`Exported ${count} sales.`);
        },
        onError: (error) => toast.error(errorMessage(error)),
    });
}
