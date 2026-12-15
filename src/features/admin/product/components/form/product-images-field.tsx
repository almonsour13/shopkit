"use client";

import { Button } from "@/shared/components/ui/button";
import {
    Field,
    FieldDescription,
    FieldError,
} from "@/shared/components/ui/field";
import { cn } from "@/shared/lib/utils";
import { ImagePlus, Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 4;
const MAX_IMAGES = 8;

export default function ProductImagesField({
    files,
    onFilesChange,
    disabled = false,
}: {
    /** New files picked but not uploaded yet. */
    files: File[];
    onFilesChange: (files: File[]) => void;
    disabled?: boolean;
}) {
    const {
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();
    const { field } = useController({ control, name: "images" });

    const urls: string[] = field.value ?? [];
    const onUrlsChange = field.onChange;

    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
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

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (canAdd && e.dataTransfer.files.length) {
            addFiles(e.dataTransfer.files);
        }
    };

    // saved images first, then newly picked files; the first one is the cover
    const tiles = [
        ...urls.map((url, i) => ({
            key: `url-${url}-${i}`,
            src: url,
            isNew: false,
            onRemove: () => onUrlsChange(urls.filter((_, n) => n !== i)),
        })),
        ...files.map((file, i) => ({
            key: `file-${file.name}-${file.lastModified}-${i}`,
            src: previews[i] ?? "",
            isNew: true,
            onRemove: () => onFilesChange(files.filter((_, n) => n !== i)),
        })),
    ];

    const openPicker = () => inputRef.current?.click();

    return (
        <FormCard title="Images">
            <Field className="flex flex-col gap-3">
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        if (canAdd) setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                        if (
                            !e.currentTarget.contains(
                                e.relatedTarget as Node | null,
                            )
                        ) {
                            setIsDragging(false);
                        }
                    }}
                    onDrop={handleDrop}
                    className={cn(
                        "rounded-lg border border-dashed transition-colors",
                        isDragging
                            ? "border-primary bg-primary/5"
                            : "border-border",
                        !canAdd && "opacity-60",
                    )}
                >
                    {tiles.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <ImagePlus className="size-6" aria-hidden />
                            </span>
                            <div className="flex flex-col gap-1">
                                <p className="text-sm font-medium">
                                    Drag images here
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    or pick them from your device
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!canAdd}
                                onClick={openPicker}
                            >
                                Choose images
                            </Button>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-3 gap-2 p-2">
                            {tiles.map((tile, i) => (
                                <li
                                    key={tile.key}
                                    className={cn(
                                        "relative aspect-square overflow-hidden rounded-md border bg-muted",
                                        i === 0 && "col-span-2 row-span-2",
                                    )}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={tile.src}
                                        alt={`Product image ${i + 1}`}
                                        className="h-full w-full object-cover"
                                    />
                                    <div className="absolute bottom-1 left-1 flex gap-1">
                                        {i === 0 && (
                                            <span className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
                                                Cover
                                            </span>
                                        )}
                                        {tile.isNew && (
                                            <span className="rounded-md bg-background/90 px-2 py-1 text-xs">
                                                New
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={tile.onRemove}
                                        disabled={disabled}
                                        aria-label={`Remove image ${i + 1}`}
                                        className="absolute right-1 top-1 rounded-full bg-background/90 p-1 shadow hover:bg-background disabled:opacity-50"
                                    >
                                        <X className="size-4" aria-hidden />
                                    </button>
                                </li>
                            ))}

                            {canAdd && (
                                <li className="aspect-square">
                                    <button
                                        type="button"
                                        onClick={openPicker}
                                        aria-label="Add images"
                                        className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                                    >
                                        <Plus className="size-5" aria-hidden />
                                        <span className="text-xs">Add</span>
                                    </button>
                                </li>
                            )}
                        </ul>
                    )}

                    <input
                        ref={inputRef}
                        type="file"
                        accept={ACCEPTED_TYPES.join(",")}
                        multiple
                        hidden
                        onChange={(e) => {
                            if (e.target.files) addFiles(e.target.files);
                            e.target.value = ""; // allow re-picking the same file
                        }}
                    />
                </div>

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
