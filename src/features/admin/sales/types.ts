import type { OrderStatus } from "@/features/admin/orders/constants";
import type { OrderSource } from "@/shared/types/order";

export type SaleState = "COMPLETED" | "RETURNED" | "VOIDED";

// "ALL" is a filter choice only; a sale always has a real source.
export type SaleSourceFilter = "ALL" | OrderSource;

export type AdminSale = {
    id: string;
    number: number;
    status: OrderStatus;
    source: OrderSource;
    saleState: SaleState;
    total: number;
    /** Sum of quantity x unitCost, from the cost snapshot on each item. */
    cost: number;
    /** total - cost */
    profit: number;
    itemCount: number;
    createdAt: string;
    /** When the sale was completed. This is the sale date. */
    completedAt: string | null;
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
        /** Cost per unit when the order was placed. */
        unitCost: number;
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
