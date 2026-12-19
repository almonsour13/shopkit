"use client";

import {
    quickCashAmounts,
    type CashEvaluation,
} from "@/features/admin/pos/lib/pos-payment";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

type PosPaymentProps = {
    total: number;
    cashReceived: string;
    evaluation: CashEvaluation;
    onCashReceivedChange: (value: string) => void;
};

// New: an optional cash calculator. It only helps at the counter (change to
// give back); the amount is not stored or sent to the server.
export default function PosPayment({
    total,
    cashReceived,
    evaluation,
    onCashReceivedChange,
}: PosPaymentProps) {
    const quick = quickCashAmounts(total);
    const invalid =
        evaluation.state === "invalid" || evaluation.state === "short";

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
