"use client";

import { Checkbox } from "@/shared/components/ui/checkbox";
import {
    ALL_PERMISSION_KEYS,
    PERMISSION_GROUPS,
    type PermissionKey,
} from "@/shared/lib/permissions";
import { cn } from "@/shared/lib/utils";

type PermissionMatrixProps = {
    value: PermissionKey[];
    onChange: (next: PermissionKey[]) => void;
    disabled?: boolean;
    className?: string;
};

// Checkbox grid grouped by section (Overview, Selling, Catalog, Access).
export default function PermissionMatrix({
    value,
    onChange,
    disabled = false,
    className,
}: PermissionMatrixProps) {
    const selected = new Set(value);

    const toggle = (key: PermissionKey, checked: boolean) => {
        const next = new Set(selected);
        if (checked) next.add(key);
        else next.delete(key);
        onChange(ALL_PERMISSION_KEYS.filter((item) => next.has(item)));
    };

    return (
        <div className={cn("flex flex-col gap-4", className)}>
            {PERMISSION_GROUPS.map((group) => (
                <fieldset key={group.group} className="flex flex-col gap-2">
                    <legend className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {group.group}
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {group.permissions.map((permission) => (
                            <label
                                key={permission.key}
                                htmlFor={`permission-${permission.key}`}
                                className={cn(
                                    "flex cursor-pointer items-start gap-3 rounded-lg border p-2.5 text-sm transition-colors hover:bg-muted/50",
                                    selected.has(permission.key) &&
                                        "border-primary/40 bg-primary/5",
                                    disabled &&
                                        "cursor-not-allowed opacity-60",
                                )}
                            >
                                <Checkbox
                                    id={`permission-${permission.key}`}
                                    className="mt-0.5"
                                    checked={selected.has(permission.key)}
                                    disabled={disabled}
                                    onCheckedChange={(checked) =>
                                        toggle(permission.key, checked)
                                    }
                                />
                                <span className="min-w-0">
                                    <span className="block font-medium">
                                        {permission.label}
                                    </span>
                                    <span className="block text-xs leading-relaxed text-muted-foreground">
                                        {permission.description}
                                    </span>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            ))}
        </div>
    );
}
