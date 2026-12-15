"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import PosCart from "@/features/admin/orders/components/pos/pos-cart";
import PosSaleSuccess from "@/features/admin/orders/components/pos/pos-sale-success-dialog";
import ProductPicker from "@/features/admin/orders/components/pos/product-picker";
import { useCreateWalkInOrder } from "@/features/admin/orders/hooks/use-create-walk-in-order";
import { usePosCart } from "@/features/admin/orders/hooks/use-pos-cart";
import { errorMessage } from "@/shared/lib/api";
import { useState } from "react";

export default function NewOrderPage() {
    const cart = usePosCart();
    const createOrder = useCreateWalkInOrder();
    const [customerName, setCustomerName] = useState("");
    const [note, setNote] = useState("");
    const [completedOrder, setCompletedOrder] = useState<{
        number: number;
        total: number;
    } | null>(null);

    const completeSale = () => {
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
                onSuccess: (order) =>
                    setCompletedOrder({
                        number: order.number,
                        total: order.total,
                    }),
            },
        );
    };

    const newSale = () => {
        cart.clear();
        setCustomerName("");
        setNote("");
        createOrder.reset();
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
                        <PosSaleSuccess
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
                            isPending={createOrder.isPending}
                            errorMessage={
                                createOrder.isError
                                    ? errorMessage(createOrder.error)
                                    : undefined
                            }
                            onCustomerNameChange={setCustomerName}
                            onNoteChange={setNote}
                            onQuantityChange={cart.setQuantity}
                            onClear={() => {
                                cart.clear();
                                setCustomerName("");
                                setNote("");
                                createOrder.reset();
                            }}
                            onComplete={completeSale}
                        />
                    </div>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
