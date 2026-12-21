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
