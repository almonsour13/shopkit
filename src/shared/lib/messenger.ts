import { formatPrice } from "@/shared/lib/format";

const page = process.env.NEXT_PUBLIC_MESSENGER_PAGE;

export const MESSENGER_URL = page ? `https://m.me/${page}` : null;

export type OrderItem = { name: string; price: number; quantity: number };

export function buildOrderMessage(items: OrderItem[], reference?: string) {
    const total = items.reduce((n, i) => n + i.price * i.quantity, 0);

    return [
        "Hi Ethan Fishing! I'd like to order:",
        ...(reference ? [`Order reference: ${reference}`] : []),
        "",
        ...items.map(
            (i, idx) =>
                `${idx + 1}. ${i.name} x${i.quantity} - ${formatPrice(i.price * i.quantity)}`,
        ),
        "",
        `Total: ${formatPrice(total)}`,
    ].join("\n");
}
