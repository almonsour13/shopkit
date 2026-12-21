"use client";

import { STORE_INFO } from "@/config/store-info";
import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import PosCart from "@/features/admin/pos/components/pos-cart";
import ProductPicker from "@/features/admin/pos/components/product-picker";
import { useCreateWalkInOrder } from "@/features/admin/pos/hooks/use-create-walk-in-order";
import { usePosCart } from "@/features/admin/pos/hooks/use-pos-cart";
import { lineTotal } from "@/features/admin/pos/lib/pos-cart";
import { evaluateCash } from "@/features/admin/pos/lib/pos-payment";
import type { SaleReceipt } from "@/features/admin/pos/lib/pos-receipt";
import { errorMessage } from "@/shared/lib/api";
import { dateFormat } from "@/shared/lib/format";
import { useState } from "react";
import { PaymentMethod } from "../../orders/constants";
import PosSaleSuccess from "../components/pos-sale-success-dialog";

export default function PosPage() {
    const cart = usePosCart();
    const createOrder = useCreateWalkInOrder();
    const [customerName, setCustomerName] = useState("");
    const [note, setNote] = useState("");
    const [cashReceived, setCashReceived] = useState(""); // new: counter cash calculator
    const [completedOrder, setCompletedOrder] = useState<SaleReceipt | null>(
        null,
    );
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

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
                    ...(product.variantId
                        ? { variantId: product.variantId }
                        : {}),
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
                        paymentMethod,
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
        <AdminPage className="">
            <AdminPageHeader title="Point of sale">
                <h1>Point of sale</h1>
            </AdminPageHeader>
            <div className="relative min-h-0 flex flex-col lg:flex-row flex-1">
                <AdminPageContent contentClassName="pb-24 lg:pb-8">
                    {completedOrder && (
                        <div className="flex flex-1 items-center justify-center p-4">
                            <PosSaleSuccess
                                receipt={completedOrder}
                                onNewSale={newSale}
                            />
                        </div>
                    )}
                    <ProductPicker cart={cart} />
                </AdminPageContent>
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
                    paymentMethod={paymentMethod}
                    onCustomerNameChange={setCustomerName}
                    onNoteChange={setNote}
                    onCashReceivedChange={setCashReceived}
                    onQuantityChange={cart.setQuantity}
                    onClear={resetSale}
                    onComplete={completeSale}
                    onPaymentMethodChange={(value) => {
                        setPaymentMethod(value);
                    }}
                />
            </div>
        </AdminPage>
    );
}
