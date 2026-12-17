"use client";

import { useReportData } from "@/features/admin/reports/hooks/use-report-data";

export function useReportStockMovements(from: string, to: string) {
    const query = useReportData(from, to);
    return { ...query, data: query.data?.stockMovements };
}
