"use client";

import { Field, FieldDescription, FieldError } from "@/shared/components/ui/field";
import { useEffect, useMemo, useState } from "react";
import ProductImagePicker from "@/features/admin/product/components/form/product-image-picker";
import { useController, useFormContext } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 4;
const MAX_IMAGES = 8;

type ProductImagesFieldProps = {
    /** New files picked but not uploaded yet. */
    files: File[];
    onFilesChange: (files: File[]) => void;
    disabled?: boolean;
};

export default function ProductImagesField({
    files,
    onFilesChange,
    disabled = false,
}: ProductImagesFieldProps) {
    const {
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();
    const { field } = useController({ control, name: "images" });

    const urls: string[] = field.value ?? [];
    const onUrlsChange = field.onChange;

    const [localError, setLocalError] = useState<string | null>(null);

    const total = urls.length + files.length;
    const remaining = MAX_IMAGES - total;
    const canAdd = !disabled && remaining > 0;
    const shownError = errors.images?.message ?? localError;

    const previews = useMemo(
        () => files.map((file) => URL.createObjectURL(file)),
        [files],
    );

    useEffect(
        () => () => previews.forEach((src) => URL.revokeObjectURL(src)),
        [previews],
    );

    const addFiles = (incoming: FileList | File[]) => {
        const problems: string[] = [];
        const valid: File[] = [];

        for (const file of Array.from(incoming)) {
            if (!ACCEPTED_TYPES.includes(file.type)) {
                problems.push(`${file.name}: only JPG, PNG or WebP`);
            } else if (file.size > MAX_SIZE_MB * 1024 * 1024) {
                problems.push(`${file.name}: larger than ${MAX_SIZE_MB}MB`);
            } else {
                valid.push(file);
            }
        }

        if (valid.length > remaining) {
            problems.push(`Max ${MAX_IMAGES} images, extra files were skipped`);
        }

        setLocalError(problems.length ? problems.join(". ") : null);
        if (valid.length > 0 && remaining > 0) {
            onFilesChange([...files, ...valid.slice(0, remaining)]);
        }
    };

    return (
        <FormCard title="Images">
            <Field className="flex flex-col gap-3">
                <ProductImagePicker
                    urls={urls}
                    files={files}
                    previews={previews}
                    disabled={disabled}
                    canAdd={canAdd}
                    onFilesPicked={addFiles}
                    onRemoveUrl={(index) => onUrlsChange(urls.filter((_, i) => i !== index))}
                    onRemoveFile={(index) => onFilesChange(files.filter((_, i) => i !== index))}
                />

                <div className="flex items-start justify-between gap-3">
                    {shownError ? (
                        <FieldError>{shownError}</FieldError>
                    ) : (
                        <FieldDescription>
                            JPG, PNG or WebP, up to {MAX_SIZE_MB}MB each. The
                            first image is the cover.
                        </FieldDescription>
                    )}
                    <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                        {total}/{MAX_IMAGES}
                    </span>
                </div>
            </Field>
        </FormCard>
    );
}
