import type { CategoryFormValues } from "@/features/admin/category/schema";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";
import type { UseFormRegister } from "react-hook-form";

type CategoryNameFieldsProps = {
    register: UseFormRegister<CategoryFormValues>;
    error?: string;
    duplicate: boolean;
    trimmed: string;
    slug: string;
};

export default function CategoryNameFields({
    register,
    error,
    duplicate,
    trimmed,
    slug,
}: CategoryNameFieldsProps) {
    return (
        <>
            <Field>
                <FieldLabel htmlFor="category-name">Name</FieldLabel>
                <Input
                    id="category-name"
                    autoComplete="off"
                    autoFocus
                    className="h-12 text-base font-medium"
                    placeholder="e.g. Fishing Rods"
                    aria-invalid={Boolean(error) || duplicate}
                    {...register("name")}
                />
                {error ? (
                    <FieldError>{error}</FieldError>
                ) : duplicate ? (
                    <FieldError>A category named “{trimmed}” already exists.</FieldError>
                ) : null}
            </Field>

            <div
                className={cn(
                    "flex flex-col gap-1 rounded-lg border bg-muted/40 p-3 transition-opacity",
                    !slug && "opacity-60",
                )}
                aria-live="polite"
            >
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Store URL
                </p>
                <p className="truncate font-mono text-sm font-medium">
                    {slug ? `/${slug}` : "/…"}
                </p>
            </div>
        </>
    );
}
