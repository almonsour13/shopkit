import {
    reconcileOrder,
    type CheckoutLine,
    type FreshProduct,
} from "@/features/order/lib/reconcile-order";
import { useOrderStore } from "@/features/order/store/order-store";
import { lineAmount, sumAmounts } from "@/shared/lib/money";
import { api } from "@/shared/lib/api";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

type ValidateResponse = { products: FreshProduct[] };

export type CheckoutItem = CheckoutLine;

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

// "A, B and C" for the warning that explains what changed.
const nameList = (names: string[]) =>
    names.length <= 1
        ? names.join("")
        : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function useCheckoutPreparation({
    onPrepared,
}: UseCheckoutPreparationOptions) {
    const replaceLines = useOrderStore((state) => state.replaceLines);
    const validateOrder = useMutation({
        mutationFn: (
            items: {
                id: string;
                variantId: string | null;
                quantity: number;
            }[],
        ) =>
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
                    variantId: line.variant?.id ?? null,
                    quantity: line.quantity,
                })),
            );
            const result = reconcileOrder(current, products);

            // Keep the cart in step with the store, so the panel shows the
            // same prices and quantities the shopper is about to send.
            if (result.stale) replaceLines(result.lines);

            if (result.items.length === 0) {
                toast.error("The items in your order are no longer available.");
                return;
            }
            if (result.needsReview) {
                const details = [
                    result.repriced.length > 0 &&
                        `Price changed: ${nameList(result.repriced)}.`,
                    result.limited.length > 0 &&
                        `Limited by stock: ${nameList(result.limited)}.`,
                    result.removed.length > 0 &&
                        `No longer available: ${nameList(result.removed)}.`,
                ].filter(Boolean);

                toast.warning("Your order was updated. Please review it.", {
                    description: details.join(" "),
                });
                return;
            }

            onPrepared(result.items, {
                // cents-based, same as the order panel total
                total: sumAmounts(
                    result.items.map((item) =>
                        lineAmount(item.price, item.quantity),
                    ),
                ),
                units: result.items.reduce((sum, item) => sum + item.quantity, 0),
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
