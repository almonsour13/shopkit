"use client";

import {
    quickCashAmounts,
    type CashEvaluation,
} from "@/features/admin/orders/lib/pos-payment";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";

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

    return (
        <div className="flex w-full flex-col gap-2">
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
                    aria-invalid={evaluation.state === "invalid" || evaluation.state === "short"}
                    value={cashReceived}
                    onChange={(event) =>
                        onCashReceivedChange(event.target.value)
                    }
                />
            </div>
            <div className="flex flex-wrap gap-2">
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
            <p
                role="status"
                aria-live="polite"
                className={cn(
                    "min-h-5 text-sm tabular-nums",
                    evaluation.state === "change" && "font-semibold text-primary",
                    (evaluation.state === "short" || evaluation.state === "invalid") &&
                        "text-destructive",
                    (evaluation.state === "empty" || evaluation.state === "exact") &&
                        "text-muted-foreground",
                )}
            >
                {evaluation.state === "change" && (
                    <>
                        Change due: <MoneyText value={evaluation.amount} />
                    </>
                )}
                {evaluation.state === "short" && (
                    <>
                        Short by <MoneyText value={evaluation.amount} />
                    </>
                )}
                {evaluation.state === "invalid" && "Enter a valid amount"}
                {evaluation.state === "exact" && "Exact amount, no change"}
            </p>
        </div>
    );
}
