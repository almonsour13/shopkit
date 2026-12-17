"use client";

import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";

export function useReportData(from: string, to: string) {
    return useAdminReports(from, to);
}
