import { api } from "@/shared/lib/api";
import { productKeys } from "@/features/admin/product/query-keys";
import type { StockMovementType } from "@/shared/types/stock-movement";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export type StockMovement = {
    id: string;
    type: StockMovementType;
    delta: number;
    stockAfter: number;
    note: string | null;
    createdAt: string; // ISO string, since it comes through JSON
    createdBy: { name: string } | null;
};

export const useStockMovements = () => {
    const { id } = useParams<{ id: string }>();
    return useQuery({
        queryKey: productKeys.stockMovements(id),
        queryFn: async () =>
            (
                await api.get<StockMovement[]>(
                    `/api/admin/products/${id}/stock-movements`,
                )
            ).data,
        enabled: Boolean(id),
    });
};
