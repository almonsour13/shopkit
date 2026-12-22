import { APP_CONFIG } from "@/config/app-config";
import { formatMoney } from "@/shared/lib/format";

const page = process.env.NEXT_PUBLIC_MESSENGER_PAGE;

export const MESSENGER_URL = page ? `https://m.me/${page}` : null;

export type OrderItem = {
    name: string;
    /** e.g. "Medium · Black"; omitted for plain products. */
    variantLabel?: string | null;
    price: number;
    quantity: number;
};

/** "Product (Medium · Black)" unless the variant is the plain default. */
export function orderItemLabel(item: Pick<OrderItem, "name" | "variantLabel">) {
    return item.variantLabel && item.variantLabel !== "Default"
        ? `${item.name} (${item.variantLabel})`
        : item.name;
}

export function buildOrderMessage(items: OrderItem[], reference?: string) {
    const total = items.reduce((n, i) => n + i.price * i.quantity, 0);

    return [
        `Hi ${APP_CONFIG.name}! I'd like to order:`,
        ...(reference ? [`Order reference: ${reference}`] : []),
        "",
        ...items.map(
            (i, idx) =>
                `${idx + 1}. ${orderItemLabel(i)} x${i.quantity} - ${formatMoney(i.price * i.quantity)}`,
        ),
        "",
        `Total: ${formatMoney(total)}`,
    ].join("\n");
}

// Messenger links cannot carry a ready-written message, so these texts are
// copied for the customer to paste into the chat.
export const buildProductQuestion = (productName: string, productUrl: string) =>
    `Hi! I have a question about ${productName}.\n${productUrl}`;

export const buildBackInStockQuestion = (
    productName: string,
    productUrl: string,
) => `Hi! Do you know when ${productName} will be back in stock?\n${productUrl}`;

export const buildSearchQuestion = (searchTerm: string) =>
    `Hi! Do you have "${searchTerm}"? I couldn't find it on your website.`;
