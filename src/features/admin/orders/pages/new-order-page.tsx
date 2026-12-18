"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import PosCart from "@/features/admin/orders/components/pos/pos-cart";
import PosSaleSuccessDialog from "@/features/admin/orders/components/pos/pos-sale-success-dialog";
import ProductPicker from "@/features/admin/orders/components/pos/product-picker";
import { useCreateWalkInOrder } from "@/features/admin/orders/hooks/use-create-walk-in-order";
import { usePosCart } from "@/features/admin/orders/hooks/use-pos-cart";
import { evaluateCash } from "@/features/admin/orders/lib/pos-payment";
import { errorMessage } from "@/shared/lib/api";
import { useState } from "react";

type CompletedSale = {
    number: number;
    total: number;
    itemCount: number;
    customerName: string;
    cashReceived: number | null;
    change: number;
};

export default function NewOrderPage() {
    const cart = usePosCart();
    const createOrder = useCreateWalkInOrder();
    const [customerName, setCustomerName] = useState("");
    const [note, setNote] = useState("");
    const [cashReceived, setCashReceived] = useState(""); // new: counter cash calculator
    const [completedOrder, setCompletedOrder] = useState<CompletedSale | null>(
        null,
    );

    // One reset for "New sale" and "Clear", which used to repeat these lines.
    const resetSale = () => {
        cart.clear();
        setCustomerName("");
        setNote("");
        setCashReceived("");
        createOrder.reset();
    };

    const completeSale = () => {
        const itemCount = cart.count;
        createOrder.mutate(
            {
                items: cart.lines.map(({ product, quantity }) => ({
                    id: product.id,
                    quantity,
                })),
                customerName,
                note,
            },
            {
                onSuccess: (order) => {
                    // change is worked out from the total the server recorded
                    const cash = evaluateCash(order.total, cashReceived);
                    setCompletedOrder({
                        number: order.number,
                        total: order.total,
                        itemCount,
                        customerName: customerName.trim(),
                        cashReceived: cash.received,
                        change: cash.state === "change" ? cash.amount : 0,
                    });
                },
            },
        );
    };

    const newSale = () => {
        resetSale();
        setCompletedOrder(null);
    };

    return (
        <AdminPage>
            <AdminPageHeader title="New order">
                <h1>New order</h1>
            </AdminPageHeader>
            <AdminPageContent contentClassName="pb-24 lg:pb-8">
                {completedOrder ? (
                    <div className="flex flex-1 items-center justify-center p-4">
                        <PosSaleSuccessDialog
                            {...completedOrder}
                            onNewSale={newSale}
                        />
                    </div>
                ) : (
                    <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row lg:items-start">
                        <ProductPicker cart={cart} />
                        <PosCart
                            lines={cart.lines}
                            count={cart.count}
                            total={cart.total}
                            customerName={customerName}
                            note={note}
                            cashReceived={cashReceived}
                            isPending={createOrder.isPending}
                            errorMessage={
                                createOrder.isError
                                    ? errorMessage(createOrder.error)
                                    : undefined
                            }
                            onCustomerNameChange={setCustomerName}
                            onNoteChange={setNote}
                            onCashReceivedChange={setCashReceived}
                            onQuantityChange={cart.setQuantity}
                            onClear={resetSale}
                            onComplete={completeSale}
                        />
                    </div>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
