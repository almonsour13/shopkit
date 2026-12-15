import type { OrderStatus } from "@/features/admin/orders/constants";

export type SaleState = "COMPLETED" | "RETURNED" | "VOIDED";

export type AdminSale = {
    id: string;
    number: number;
    status: OrderStatus;
    saleState: SaleState;
    total: number;
    itemCount: number;
    createdAt: string;
    customerName: string | null;
};

export type AdminSaleDetails = AdminSale & {
    updatedAt: string;
    note: string | null;
    customerContact: string | null;
    reviewedAt: string | null;
    reviewedBy: { name: string } | null;
    auditEvent: {
        action: SaleAction;
        createdAt: string;
        createdBy: string | null;
    } | null;
    items: {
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
    }[];
};

export type SaleAction = "VOID" | "RETURN";
