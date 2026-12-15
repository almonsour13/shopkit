"use client";

import { useCategories } from "@/features/catalog";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { errorMessage } from "@/shared/lib/api";
import { cn, slugify } from "@/shared/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import {
    cloneElement,
    isValidElement,
    useEffect,
    useState,
    type ReactElement,
} from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import {
    useCreateCategory,
    type CreatedCategory,
} from "@/features/admin/category/hooks/use-create-category";
import { categoryFormSchema, type CategoryFormValues } from "@/features/admin/category/schema";

type TriggerProps = { onClick?: (e: React.MouseEvent) => void };

type AddCategoryDialogProps = {
    /** called with the new category, for example to select its tab */
    onCreated?: (category: CreatedCategory) => void;
    trigger?: ReactElement<TriggerProps>;
};

export default function AddCategoryDialog({
    onCreated,
    trigger,
}: AddCategoryDialogProps) {
    const [open, setOpen] = useState(false);
    const create = useCreateCategory();
    const { data: categories } = useCategories();

    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: { name: "" },
    });

    // start clean every time the dialog opens
    useEffect(() => {
        if (open) {
            reset({ name: "" });
            create.reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, reset]);

    const name = useWatch({ control, name: "name" }) ?? "";
    const trimmed = name.trim();
    const slug = slugify(trimmed);
    const duplicate = Boolean(
        trimmed &&
        categories?.some((c) => c.name.toLowerCase() === trimmed.toLowerCase()),
    );
    const isBusy = isSubmitting || create.isPending;
    const canSubmit = Boolean(trimmed) && !duplicate && !isBusy;

    const onSubmit: SubmitHandler<CategoryFormValues> = async (values) => {
        try {
            const category = await create.mutateAsync(values);
            onCreated?.(category);
            setOpen(false);
        } catch (e) {
            setError("root", { message: errorMessage(e) });
        }
    };

    const defaultTrigger = (
        <Button
            type="button"
            size="icon-xl"
            className="shrink-0"
            aria-label="Add category"
        >
            <Plus className="size-5" aria-hidden />
        </Button>
    );

    const element = isValidElement<TriggerProps>(trigger)
        ? trigger
        : defaultTrigger;

    const triggerNode = cloneElement(element, {
        onClick: (e: React.MouseEvent) => {
            element.props.onClick?.(e); // keep the caller's own handler
            setOpen(true);
        },
    });

    return (
        <>
            {triggerNode}

            <Dialog
                open={open}
                onOpenChange={(next) => !isBusy && setOpen(next)}
            >
                <DialogContent className="sm:max-w-md">
                    <form
                        onSubmit={(e) => {
                            // the dialog is rendered inside the product form, and React
                            // bubbles submit through portals, so stop it here
                            e.stopPropagation();
                            void handleSubmit(onSubmit)(e);
                        }}
                        noValidate
                        className="flex flex-col gap-5"
                    >
                        <DialogHeader>
                            <DialogTitle>Add category</DialogTitle>
                            <DialogDescription>
                                Categories group products in the store and in
                                this list.
                            </DialogDescription>
                        </DialogHeader>

                        <Field>
                            <FieldLabel htmlFor="category-name">
                                Name
                            </FieldLabel>
                            <Input
                                id="category-name"
                                autoComplete="off"
                                autoFocus
                                className="h-12 text-base font-medium"
                                placeholder="e.g. Fishing Rods"
                                aria-invalid={Boolean(errors.name) || duplicate}
                                {...register("name")}
                            />
                            {errors.name ? (
                                <FieldError>{errors.name.message}</FieldError>
                            ) : duplicate ? (
                                <FieldError>
                                    A category named “{trimmed}” already exists.
                                </FieldError>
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

                        {errors.root && (
                            <FieldError>{errors.root.message}</FieldError>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                size="xl"
                                disabled={isBusy}
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="xl"
                                disabled={!canSubmit}
                            >
                                {isBusy ? "Adding..." : "Add category"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
