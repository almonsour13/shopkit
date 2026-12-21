import type {
    OrderSource,
    OrderStatus,
} from "@/features/admin/orders/constants";
import { orderKeys } from "@/features/admin/orders/query-keys";
import { api } from "@/shared/lib/api";
import type { ProductStatus } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useParams } from "next/navigation";

export type AdminOrderItem = {
    id: string;
    productId: string | null;
    variantId: string | null;
    variantLabel: string | null;
    productName: string;
    productSku: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    product: {
        id: string;
        slug: string;
        status: ProductStatus;
        stocks: number;
        lowStockAt: number;
        price: number;
        imageUrl: string | null;
    } | null;
};

export type AdminOrderDetails = {
    id: string;
    number: number;
    status: OrderStatus;
    source: OrderSource;
    total: number;
    customerName: string | null;
    customerContact: string | null;
    note: string | null;
    createdAt: string;
    updatedAt: string;
    reviewedAt: string | null;
    reviewedBy: { name: string } | null;
    rejectionReason: string | null;
    completedAt: string | null;
    cancelledAt: string | null;
    voidedAt: string | null;
    voidReason: string | null;
    voidedBy: { name: string } | null;
    returnedAt: string | null;
    items: AdminOrderItem[];
};

const is404 = (error: unknown) =>
    isAxiosError(error) && error.response?.status === 404;

export function useAdminOrderDetails() {
    const { number } = useParams<{ number: string }>();

    const query = useQuery({
        queryKey: orderKeys.detail(number),
        queryFn: async ({ signal }) =>
            (
                await api.get<AdminOrderDetails>(`/api/admin/orders/${number}`, {
                    signal,
                })
            ).data,
        enabled: Boolean(number),
        retry: (count, error) => !is404(error) && count < 2,
    });

    return { ...query, isNotFound: is404(query.error) };
}
