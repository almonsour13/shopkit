"use client";

import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";

type OrderCustomerFieldsProps = {
    idPrefix: string;
    customerName: string;
    customerContact?: string;
    note: string;
    disabled?: boolean;
    noteRows?: number;
    notePlaceholder?: string;
    id?: string;
    className?: string;
    onCustomerNameChange: (value: string) => void;
    onCustomerContactChange?: (value: string) => void;
    onNoteChange: (value: string) => void;
};

export default function OrderCustomerFields({
    idPrefix,
    customerName,
    customerContact,
    note,
    disabled = false,
    noteRows = 3,
    notePlaceholder,
    id,
    className,
    onCustomerNameChange,
    onCustomerContactChange,
    onNoteChange,
}: OrderCustomerFieldsProps) {
    return (
        <FieldGroup id={id} className={className ?? "gap-3"}>
            <Field>
                <FieldLabel htmlFor={`${idPrefix}-customer-name`}>
                    Customer name
                </FieldLabel>
                <Input
                    id={`${idPrefix}-customer-name`}
                    autoComplete="off"
                    maxLength={100}
                    value={customerName}
                    disabled={disabled}
                    onChange={(event) =>
                        onCustomerNameChange(event.target.value)
                    }
                />
            </Field>
            {onCustomerContactChange && (
                <Field>
                    <FieldLabel htmlFor={`${idPrefix}-customer-contact`}>
                        Contact
                    </FieldLabel>
                    <Input
                        id={`${idPrefix}-customer-contact`}
                        autoComplete="off"
                        maxLength={200}
                        value={customerContact ?? ""}
                        disabled={disabled}
                        placeholder="Messenger name, phone, etc."
                        onChange={(event) =>
                            onCustomerContactChange(event.target.value)
                        }
                    />
                </Field>
            )}
            <Field>
                <FieldLabel htmlFor={`${idPrefix}-note`}>Note</FieldLabel>
                <Textarea
                    id={`${idPrefix}-note`}
                    rows={noteRows}
                    maxLength={500}
                    value={note}
                    disabled={disabled}
                    placeholder={notePlaceholder}
                    onChange={(event) => onNoteChange(event.target.value)}
                />
            </Field>
        </FieldGroup>
    );
}
