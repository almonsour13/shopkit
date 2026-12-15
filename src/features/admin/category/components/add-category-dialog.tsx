"use client";

import { useCategories } from "@/features/catalog";
import AddCategoryForm from "@/features/admin/category/components/add-category-form";
import { Button } from "@/shared/components/ui/button";
import { Dialog } from "@/shared/components/ui/dialog";
import { errorMessage } from "@/shared/lib/api";
import { slugify } from "@/shared/lib/utils";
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
                <AddCategoryForm
                    register={register}
                    errors={errors}
                    duplicate={duplicate}
                    trimmed={trimmed}
                    slug={slug}
                    isBusy={isBusy}
                    canSubmit={canSubmit}
                    onCancel={() => setOpen(false)}
                    onSubmit={(event) => {
                        // React submit events bubble through the dialog portal into the parent product form.
                        event.stopPropagation();
                        void handleSubmit(onSubmit)(event);
                    }}
                />
            </Dialog>
        </>
    );
}
