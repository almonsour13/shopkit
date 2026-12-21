import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import {
    lineTotalFromPrice,
    maxLineQuantity,
    summarizeLines,
} from "@/features/admin/orders/lib/order-lines";
import type { Product, ProductStatus } from "@/shared/types";

export type OrderEditProduct = {
    id: string;
    name: string;
    sku: string;
    price: number;
    stocks: number;
    lowStockAt: number;
    status: ProductStatus;
    imageUrl: string | null;
    variantId?: string | null;
    variantLabel?: string | null;
};

export type OrderEditLine = {
    key: string;
    orderItemId?: string;
    productId: string | null;
    variantId: string | null;
    variantLabel: string | null;
    productName: string;
    productSku: string;
    unitPrice: number;
    quantity: number;
    product: OrderEditProduct | null;
    imageUrl: string | null;
};

export type OrderEditDetails = {
    customerName: string;
    customerContact: string;
    note: string;
};

export type UpdateOrderPayload = {
    items: Array<{
        orderItemId?: string;
        productId: string | null;
        variantId?: string | null;
        quantity: number;
    }>;
    customerName: string;
    customerContact: string;
    note: string;
    expectedUpdatedAt: string;
};

const toEditProduct = (product: Product): OrderEditProduct => ({
    id: product.id,
    name: product.productName ?? product.name,
    sku: product.sku ?? "",
    price: Number(product.price),
    stocks: product.stocks,
    lowStockAt: product.lowStockAt,
    status: "ACTIVE",
    imageUrl: product.images[0] ?? null,
    variantId: product.variantId ?? null,
    variantLabel: product.variantLabel ?? null,
});

export function buildOrderEditLines(
    order: AdminOrderDetails,
): OrderEditLine[] {
    return order.items.map((item) => ({
        key: item.id,
        orderItemId: item.id,
        productId: item.productId,
        variantId: item.variantId ?? null,
        variantLabel: item.variantLabel ?? null,
        productName: item.productName,
        productSku: item.productSku,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        product: item.product
            ? {
                  id: item.product.id,
                  name: item.productName,
                  sku: item.productSku,
                  price: item.product.price,
                  stocks: item.product.stocks,
                  lowStockAt: item.product.lowStockAt,
                  status: item.product.status,
                  imageUrl: item.product.imageUrl,
                  variantId: item.variantId ?? null,
                  variantLabel: item.variantLabel ?? null,
              }
            : null,
        imageUrl: item.product?.imageUrl ?? null,
    }));
}

export function addProductToOrderEdit(
    lines: OrderEditLine[],
    product: Product,
) {
    if (product.stocks < 1) return lines;

    const variantId = product.variantId ?? null;
    const existing = lines.find(
        (line) =>
            line.productId === product.id &&
            (line.variantId ?? null) === variantId,
    );
    if (existing) {
        const max = maxLineQuantity(product);
        if (existing.quantity >= max) return lines;

        return lines.map((line) =>
            line.key === existing.key
                ? {
                      ...line,
                      quantity: Math.min(line.quantity + 1, max),
                      product: toEditProduct(product),
                      imageUrl: product.images[0] ?? null,
                  }
                : line,
        );
    }

    return [
        ...lines,
        {
            key: `${product.id}:${variantId ?? ""}`,
            productId: product.id,
            variantId,
            variantLabel: product.variantLabel ?? null,
            productName: product.productName ?? product.name,
            productSku: product.sku ?? "",
            unitPrice: Number(product.price),
            quantity: 1,
            product: toEditProduct(product),
            imageUrl: product.images[0] ?? null,
        },
    ];
}

export function setOrderEditLineQuantity(
    lines: OrderEditLine[],
    key: string,
    nextQuantity: number,
) {
    if (!Number.isFinite(nextQuantity)) return lines;

    return lines.flatMap((line) => {
        if (line.key !== key) return [line];
        if (nextQuantity < 1) return [];

        const available = Boolean(
            line.product && line.product.status === "ACTIVE",
        );
        const max =
            available && line.product
                ? Math.max(line.quantity, maxLineQuantity(line.product))
                : line.quantity;

        return [
            {
                ...line,
                quantity: Math.min(Math.floor(nextQuantity), max),
            },
        ];
    });
}

export const orderEditLineTotal = (
    line: Pick<OrderEditLine, "unitPrice" | "quantity">,
) => lineTotalFromPrice(line.unitPrice, line.quantity);

export function summarizeOrderEdit(lines: OrderEditLine[]) {
    return summarizeLines(lines);
}

export function toUpdateOrderPayload(
    lines: OrderEditLine[],
    details: OrderEditDetails,
    expectedUpdatedAt: string,
): UpdateOrderPayload {
    return {
        items: lines.map((line) => ({
            ...(line.orderItemId ? { orderItemId: line.orderItemId } : {}),
            productId: line.productId,
            variantId: line.variantId,
            quantity: line.quantity,
        })),
        customerName: details.customerName.trim(),
        customerContact: details.customerContact.trim(),
        note: details.note.trim(),
        expectedUpdatedAt,
    };
}

export function orderEditSnapshot(
    lines: OrderEditLine[],
    details: OrderEditDetails,
    expectedUpdatedAt: string,
) {
    return JSON.stringify(
        toUpdateOrderPayload(lines, details, expectedUpdatedAt),
    );
}

export type OrderEditChangeSummary = {
    added: number;
    removed: number;
    updated: number;
    detailsChanged: boolean;
};

/** What changed since the order was opened, for the footer summary. */
export function summarizeOrderEditChanges(
    initialLines: OrderEditLine[],
    initialDetails: OrderEditDetails,
    lines: OrderEditLine[],
    details: OrderEditDetails,
): OrderEditChangeSummary {
    const initialByKey = new Map(initialLines.map((line) => [line.key, line]));
    const currentKeys = new Set(lines.map((line) => line.key));

    let added = 0;
    let updated = 0;
    for (const line of lines) {
        const before = initialByKey.get(line.key);
        if (!before) added += 1;
        else if (before.quantity !== line.quantity) updated += 1;
    }

    const removed = initialLines.filter(
        (line) => !currentKeys.has(line.key),
    ).length;
    const detailsChanged =
        initialDetails.customerName.trim() !== details.customerName.trim() ||
        initialDetails.customerContact.trim() !==
            details.customerContact.trim() ||
        initialDetails.note.trim() !== details.note.trim();

    return { added, removed, updated, detailsChanged };
}

export function describeOrderEditChanges(
    changes: OrderEditChangeSummary,
): string {
    const parts: string[] = [];
    if (changes.added > 0) parts.push(`${changes.added} added`);
    if (changes.removed > 0) parts.push(`${changes.removed} removed`);
    if (changes.updated > 0) {
        parts.push(
            `${changes.updated} ${
                changes.updated === 1 ? "quantity" : "quantities"
            } changed`,
        );
    }
    if (changes.detailsChanged) parts.push("details edited");
    return parts.join(" · ");
}
