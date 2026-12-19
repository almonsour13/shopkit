"use client";

import { STORE_INFO } from "@/config/store-info";
import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import PosCart from "@/features/admin/pos/components/pos-cart";
import PosSaleSuccess from "@/features/admin/pos/components/pos-sale-success-dialog";
import ProductPicker from "@/features/admin/pos/components/product-picker";
import { useCreateWalkInOrder } from "@/features/admin/pos/hooks/use-create-walk-in-order";
import { usePosCart } from "@/features/admin/pos/hooks/use-pos-cart";
import { lineTotal } from "@/features/admin/pos/lib/pos-cart";
import { evaluateCash } from "@/features/admin/pos/lib/pos-payment";
import type { SaleReceipt } from "@/features/admin/pos/lib/pos-receipt";
import { errorMessage } from "@/shared/lib/api";
import { dateFormat } from "@/shared/lib/format";
import { useState } from "react";

export default function PosPage() {
    const cart = usePosCart();
    const createOrder = useCreateWalkInOrder();
    const [customerName, setCustomerName] = useState("");
    const [note, setNote] = useState("");
    const [cashReceived, setCashReceived] = useState(""); // new: counter cash calculator
    const [completedOrder, setCompletedOrder] = useState<SaleReceipt | null>(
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
        // snapshot of the items at the moment of sale, for the success dialog
        const items = cart.lines.map(({ product, quantity }) => ({
            name: product.name,
            quantity,
            unitPrice: product.price,
            total: lineTotal(product, quantity),
        }));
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
                        storeName: STORE_INFO.name,
                        number: order.number,
                        dateLabel: dateFormat.format(new Date()),
                        items,
                        total: order.total,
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
            <AdminPageHeader title="POS" className="">
                <h1>Point of sale</h1>
            </AdminPageHeader>
            <AdminPageContent contentClassName="pb-24 lg:pb-8">
                {completedOrder ? (
                    <div className="flex flex-1 items-center justify-center p-4">
                        <PosSaleSuccess
                            receipt={completedOrder}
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
