import type { OrderStatus } from "@/features/admin/orders/constants";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useParams } from "next/navigation";
export type AdminOrderItem = {
    id: string;
    productName: string;
    productSku: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    product: {
        slug: string;
        stocks: number;
        imageUrl: string | null;
    } | null;
};
export type AdminOrderDetails = {
    id: string;
    number: number;
    status: OrderStatus;
    total: number;
    createdAt: string;
    updatedAt: string;
    reviewedAt: string | null;
    reviewedBy: { name: string } | null;
    returnedAt: string | null;
    items: AdminOrderItem[];
};

const is404 = (e: unknown) => isAxiosError(e) && e.response?.status === 404;

export function useAdminOrderDetails() {
    const { number } = useParams<{ number: string }>();

    const query = useQuery({
        // "orders" prefix: invalidating ["orders"] refreshes list, summary and this
        queryKey: orderKeys.detail(number),
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminOrderDetails>(
                    `/api/admin/orders/${number}`,
                    {
                        signal,
                    },
                )
            ).data,
        enabled: Boolean(number),
        retry: (count, error) => !is404(error) && count < 2,
    });

    return { ...query, isNotFound: is404(query.error) };
}
