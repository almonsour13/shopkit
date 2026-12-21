"use client";

import {
    PAYMENT_METHOD_LABELS,
    PAYMENT_METHODS,
    type PaymentMethod,
} from "@/features/admin/orders/constants";
import {
    quickCashAmounts,
    type CashEvaluation,
} from "@/features/admin/pos/lib/pos-payment";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

type PosPaymentProps = {
    total: number;
    paymentMethod: PaymentMethod;
    cashReceived: string;
    evaluation: CashEvaluation;
    onPaymentMethodChange: (method: PaymentMethod) => void;
    onCashReceivedChange: (value: string) => void;
};

// The method is recorded on the sale. The cash calculator is optional and only
// applies to cash; when an amount is entered it is recorded with the change.
export default function PosPayment({
    total,
    paymentMethod,
    cashReceived,
    evaluation,
    onPaymentMethodChange,
    onCashReceivedChange,
}: PosPaymentProps) {
    const quick = quickCashAmounts(total);
    const invalid =
        evaluation.state === "invalid" || evaluation.state === "short";

    return (
        <div className="flex w-full flex-col gap-3">
            <div
                role="group"
                aria-label="Payment method"
                className="grid grid-cols-4 gap-1.5"
            >
                {PAYMENT_METHODS.map((method) => (
                    <Button
                        key={method}
                        type="button"
                        size="sm"
                        variant={
                            method === paymentMethod ? "default" : "outline"
                        }
                        aria-pressed={method === paymentMethod}
                        onClick={() => onPaymentMethodChange(method)}
                    >
                        {PAYMENT_METHOD_LABELS[method]}
                    </Button>
                ))}
            </div>
            {paymentMethod === "CASH" && (
                <CashCalculator
                    total={total}
                    cashReceived={cashReceived}
                    evaluation={evaluation}
                    quick={quick}
                    invalid={invalid}
                    onCashReceivedChange={onCashReceivedChange}
                />
            )}
        </div>
    );
}

type CashCalculatorProps = {
    total: number;
    cashReceived: string;
    evaluation: CashEvaluation;
    quick: number[];
    invalid: boolean;
    onCashReceivedChange: (value: string) => void;
};

function CashCalculator({
    total,
    cashReceived,
    evaluation,
    quick,
    invalid,
    onCashReceivedChange,
}: CashCalculatorProps) {
    return (
        <div className="hidden lg:flex w-full flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
                <label
                    htmlFor="pos-cash-received"
                    className="text-sm font-medium"
                >
                    Cash received{" "}
                    <span className="font-normal text-muted-foreground">
                        (optional)
                    </span>
                </label>
                <Input
                    id="pos-cash-received"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    className="h-9 w-32 text-right tabular-nums"
                    aria-invalid={invalid}
                    value={cashReceived}
                    onChange={(event) =>
                        onCashReceivedChange(event.target.value)
                    }
                />
            </div>
            <div className="flex flex-wrap gap-1.5">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onCashReceivedChange(total.toFixed(2))}
                >
                    Exact
                </Button>
                {quick.map((amount) => (
                    <Button
                        key={amount}
                        type="button"
                        size="sm"
                        variant="outline"
                        className="tabular-nums"
                        onClick={() => onCashReceivedChange(String(amount))}
                    >
                        <MoneyText value={amount} />
                    </Button>
                ))}
            </div>
            {/* Fixed height so the button below doesn't jump while typing. */}
            <div role="status" aria-live="polite">
                {evaluation.state === "exact" ? (
                    <p className="text-sm text-muted-foreground">
                        Exact amount — no change
                    </p>
                ) : evaluation.state === "short" ? (
                    <p className="flex items-center justify-between gap-3  text-sm text-destructive">
                        <span>Short by</span>
                        <span className="font-semibold tabular-nums">
                            <MoneyText value={evaluation.amount} />
                        </span>
                    </p>
                ) : evaluation.state === "invalid" ? (
                    <p className="text-sm text-destructive">
                        Enter a valid amount
                    </p>
                ) : (
                    <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                        <span>Change due</span>
                        <span className="tabular-nums text-primary">
                            <MoneyText value={evaluation.amount} />
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
