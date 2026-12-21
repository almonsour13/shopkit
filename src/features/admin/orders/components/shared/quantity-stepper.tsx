"use client";

import { Button } from "@/shared/components/ui/button";
import { ButtonGroup } from "@/shared/components/ui/button-group";
import { Input } from "@/shared/components/ui/input";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

type OrderQuantityStepperProps = {
    quantity: number;
    max: number;
    label: string;
    disabled?: boolean;
    onChange: (quantity: number) => void;
};

export default function OrderQuantityStepper({
    quantity,
    max,
    label,
    disabled = false,
    onChange,
}: OrderQuantityStepperProps) {
    const [draft, setDraft] = useState<string | null>(null);
    const atMax = quantity >= max;
    // At one, stepping down removes the line, so the button says so.
    const removesLine = quantity <= 1;

    const commitDraft = () => {
        const next = Number(draft);
        if (draft !== null && Number.isInteger(next) && next >= 1) {
            onChange(next);
        }
        setDraft(null);
    };

    return (
        <ButtonGroup>
            <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label={
                    removesLine ? `Remove ${label}` : `Remove one ${label}`
                }
                disabled={disabled}
                onClick={() => onChange(quantity - 1)}
            >
                {removesLine ? <Trash2 aria-hidden /> : <Minus aria-hidden />}
            </Button>
            <Input
                inputMode="numeric"
                aria-label={`Quantity of ${label}`}
                className="h-9 w-12 rounded-none px-1 text-center tabular-nums"
                value={draft ?? String(quantity)}
                disabled={disabled}
                onFocus={(event) => event.target.select()}
                onChange={(event) =>
                    setDraft(event.target.value.replace(/\D/g, "").slice(0, 2))
                }
                onBlur={commitDraft}
                onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                    if (event.key === "Escape") setDraft(null);
                }}
            />
            <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label={`Add one ${label}`}
                disabled={disabled || atMax}
                onClick={() => onChange(quantity + 1)}
            >
                <Plus aria-hidden />
            </Button>
        </ButtonGroup>
    );
}
