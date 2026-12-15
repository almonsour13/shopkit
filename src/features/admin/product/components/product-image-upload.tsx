"use client";

import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { cn } from "@/shared/lib/utils";
import { ImagePlus, Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 4;

type ProductImageUploadProps = {
    /** Already-saved image URLs (the form's `images` value). */
    urls: string[];
    onUrlsChange: (urls: string[]) => void;
    /** New files picked but not uploaded yet. */
    files: File[];
    onFilesChange: (files: File[]) => void;
    max?: number;
    disabled?: boolean;
    error?: string;
};

export default function ProductImageUpload({
    urls,
    onUrlsChange,
    files,
    onFilesChange,
    max = 8,
    disabled = false,
    error,
}: ProductImageUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const total = urls.length + files.length;
    const remaining = max - total;
    const canAdd = !disabled && remaining > 0;
    const shownError = error ?? localError;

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
            problems.push(`Max ${max} images, extra files were skipped`);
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
        <Field className="flex flex-col gap-2">
            <div className="hidden flex items-baseline justify-between">
                <FieldLabel>Images</FieldLabel>
                <span className="text-sm tabular-nums text-muted-foreground">
                    {total}/{max}
                </span>
            </div>

            <Card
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
                    "ring-0 border border-dashed transition-colors",
                    isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border",
                    !canAdd && "opacity-60",
                )}
            >
                {tiles.length === 0 ? (
                    <div className="flex min-h-56 flex-col items-center justify-center gap-2 p-6 text-center">
                        <ImagePlus
                            size={28}
                            className="text-muted-foreground"
                            aria-hidden
                        />
                        <p className="text-sm text-muted-foreground">
                            Drag images here, or
                        </p>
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
                                        <span className="rounded bg-primary px-1.5 py-0.5 text-xs font-medium text-primary-foreground">
                                            Cover
                                        </span>
                                    )}
                                    {tile.isNew && (
                                        <span className="rounded bg-background/90 px-1.5 py-0.5 text-xs">
                                            New
                                        </span>
                                    )}
                                </div>
                                <RemoveButton
                                    onClick={tile.onRemove}
                                    disabled={disabled}
                                    label={`Remove image ${i + 1}`}
                                />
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
            </Card>

            {shownError ? (
                <FieldError>{shownError}</FieldError>
            ) : (
                <FieldDescription>
                    JPG, PNG or WebP, up to {MAX_SIZE_MB}MB each. The first
                    image is the cover.
                </FieldDescription>
            )}
        </Field>
    );
}

function RemoveButton({
    onClick,
    disabled,
    label,
}: {
    onClick: () => void;
    disabled: boolean;
    label: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="absolute right-1 top-1 rounded-full bg-background/90 p-1 shadow hover:bg-background disabled:opacity-50"
        >
            <X size={14} aria-hidden />
        </button>
    );
}
