export type AdminOrderStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminOrderSummary {
    id: string;
    reference: string;
    status: AdminOrderStatus;
    total: number;
    createdAt: string;
    _count: { items: number };
}

export interface AdminOrder extends Omit<AdminOrderSummary, "_count"> {
    items: {
        id: string;
        productId: string | null;
        productName: string;
        productSku: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
    }[];
}
