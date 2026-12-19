"use client";

import OrderEditPanel from "@/features/admin/orders/components/edit/order-edit-panel";
import OrderEditProductPicker from "@/features/admin/orders/components/edit/order-edit-product-picker";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { useUpdateOrder } from "@/features/admin/orders/hooks/use-update-order";
import {
    addProductToOrderEdit,
    buildOrderEditLines,
    orderEditSnapshot,
    setOrderEditLineQuantity,
    summarizeOrderEdit,
    summarizeOrderEditChanges,
    toUpdateOrderPayload,
    type OrderEditLine,
} from "@/features/admin/orders/lib/order-edit";
import { errorMessage } from "@/shared/lib/api";
import type { Product } from "@/shared/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type OrderEditFormProps = {
    order: AdminOrderDetails;
};

export default function OrderEditForm({ order }: OrderEditFormProps) {
    const router = useRouter();
    const updateOrder = useUpdateOrder();
    const [initial] = useState(() => ({
        lines: buildOrderEditLines(order),
        customerName: order.customerName ?? "",
        customerContact: order.customerContact ?? "",
        note: order.note ?? "",
        expectedUpdatedAt: order.updatedAt,
    }));
    const [lines, setLines] = useState<OrderEditLine[]>(initial.lines);
    const [customerName, setCustomerName] = useState(initial.customerName);
    const [customerContact, setCustomerContact] = useState(
        initial.customerContact,
    );
    const [note, setNote] = useState(initial.note);
    const [error, setError] = useState<string | null>(null);

    const initialDetails = useMemo(
        () => ({
            customerName: initial.customerName,
            customerContact: initial.customerContact,
            note: initial.note,
        }),
        [initial],
    );
    const initialQuantities = useMemo(
        () => new Map(initial.lines.map((line) => [line.key, line.quantity])),
        [initial],
    );
    const initialSnapshot = useMemo(
        () =>
            orderEditSnapshot(
                initial.lines,
                initialDetails,
                initial.expectedUpdatedAt,
            ),
        [initial, initialDetails],
    );
    const currentSnapshot = useMemo(
        () =>
            orderEditSnapshot(
                lines,
                { customerName, customerContact, note },
                initial.expectedUpdatedAt,
            ),
        [lines, customerName, customerContact, note, initial.expectedUpdatedAt],
    );
    const hasChanges = currentSnapshot !== initialSnapshot;
    const summary = useMemo(() => summarizeOrderEdit(lines), [lines]);
    const changes = useMemo(
        () =>
            summarizeOrderEditChanges(
                initial.lines,
                initialDetails,
                lines,
                { customerName, customerContact, note },
            ),
        [initial, initialDetails, lines, customerName, customerContact, note],
    );
    const isSaving = updateOrder.isPending;

    useEffect(() => {
        if (!hasChanges || isSaving) return;
        const handler = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener("beforeunload", handler);
        return () => window.removeEventListener("beforeunload", handler);
    }, [hasChanges, isSaving]);

    const addProduct = useCallback((product: Product) => {
        setLines((current) => addProductToOrderEdit(current, product));
        setError(null);
    }, []);

    const setQuantity = useCallback((key: string, quantity: number) => {
        setLines((current) => setOrderEditLineQuantity(current, key, quantity));
        setError(null);
    }, []);

    const removeLine = useCallback((key: string) => {
        setLines((current) => current.filter((line) => line.key !== key));
        setError(null);
    }, []);

    const save = async () => {
        if (!hasChanges || isSaving || lines.length === 0) return;
        setError(null);
        try {
            const updated = await updateOrder.mutateAsync({
                number: order.number,
                data: toUpdateOrderPayload(
                    lines,
                    { customerName, customerContact, note },
                    initial.expectedUpdatedAt,
                ),
            });
            toast.success(`Order #${order.number} updated`);
            router.push(`/admin/orders/${updated.number}`);
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    const cancel = () => {
        if (isSaving) return;
        router.push(`/admin/orders/${order.number}`);
    };

    return (
        <form
            className="flex flex-col gap-5 lg:flex-row lg:items-start"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                void save();
            }}
        >
            <div className="order-last min-w-0 flex-1 lg:order-first">
                <OrderEditProductPicker lines={lines} onAdd={addProduct} />
            </div>
            {/* Same fixed-height workspace as the POS cart, so the save
                footer stays on screen however many lines the order has. */}
            <div className="order-first w-full shrink-0 lg:order-last lg:sticky lg:top-8 lg:h-[calc(100svh-6rem)] lg:w-96">
                <OrderEditPanel
                    order={order}
                    lines={lines}
                    originalQuantities={initialQuantities}
                    summary={summary}
                    changes={changes}
                    customerName={customerName}
                    customerContact={customerContact}
                    note={note}
                    hasChanges={hasChanges}
                    isSaving={isSaving}
                    error={error}
                    onCustomerNameChange={setCustomerName}
                    onCustomerContactChange={setCustomerContact}
                    onNoteChange={setNote}
                    onQuantityChange={setQuantity}
                    onRemoveLine={removeLine}
                    onCancel={cancel}
                />
            </div>
        </form>
    );
}
