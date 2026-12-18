import { useOrderStore } from "@/features/order/store/order-store";
import { lineAmount, sumAmounts } from "@/shared/lib/money";
import { api } from "@/shared/lib/api";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

type ValidateResponse = {
    products: {
        id: string;
        name: string;
        price: number | string;
        stocks: number;
    }[];
};

export type CheckoutItem = {
    id: string;
    name: string;
    price: number;
    quantity: number;
};

export type CheckoutSummary = { total: number; units: number };

type UseCheckoutPreparationOptions = {
    onPrepared: (items: CheckoutItem[], summary: CheckoutSummary) => void;
};

function errorText(error: unknown) {
    if (isAxiosError(error)) {
        if (!error.response) return "Cannot reach the server";
        const data = error.response.data;
        if (typeof data?.message === "string") return data.message;
        return `Request failed (${error.response.status})`;
    }
    return error instanceof Error ? error.message : "Unknown error";
}

export function useCheckoutPreparation({
    onPrepared,
}: UseCheckoutPreparationOptions) {
    const setQuantity = useOrderStore((state) => state.setQuantity);
    const validateOrder = useMutation({
        mutationFn: (items: { id: string; quantity: number }[]) =>
            api
                .post<ValidateResponse>("/api/order/validate", { items })
                .then((response) => response.data),
    });

    async function prepare() {
        const current = useOrderStore.getState().lines;
        if (current.length === 0) return;

        try {
            const { products } = await validateOrder.mutateAsync(
                current.map((line) => ({
                    id: line.product.id,
                    quantity: line.quantity,
                })),
            );
            const fresh = new Map(products.map((product) => [product.id, product]));
            const items: CheckoutItem[] = [];
            let adjusted = false;

            for (const { product, quantity } of current) {
                const latest = fresh.get(product.id);
                if (!latest || latest.stocks <= 0) {
                    setQuantity(product.id, 0);
                    adjusted = true;
                    continue;
                }

                const availableQuantity = Math.min(quantity, latest.stocks);
                if (availableQuantity !== quantity) {
                    setQuantity(product.id, availableQuantity);
                    adjusted = true;
                }
                items.push({
                    id: latest.id,
                    name: latest.name,
                    price: Number(latest.price),
                    quantity: availableQuantity,
                });
            }

            if (items.length === 0) {
                toast.error("The items in your order are no longer available.");
                return;
            }
            if (adjusted) {
                toast.warning(
                    "Some items were unavailable or limited by stock. Please review your order.",
                );
                return;
            }

            onPrepared(items, {
                // cents-based, same as the order panel total
                total: sumAmounts(
                    items.map((item) => lineAmount(item.price, item.quantity)),
                ),
                units: items.reduce((sum, item) => sum + item.quantity, 0),
            });
        } catch (error) {
            console.error("Order preparation failed:", error);
            toast.error("Could not prepare your order.", {
                description: errorText(error),
            });
        }
    }

    return { prepare, isPending: validateOrder.isPending };
}
