"use client";

import { Image } from "@/shared/components/image";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { ImagePlus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";

type ProductImagePickerProps = {
    urls: string[];
    files: File[];
    previews: string[];
    disabled: boolean;
    canAdd: boolean;
    onFilesPicked: (files: FileList | File[]) => void;
    onRemoveUrl: (index: number) => void;
    onRemoveFile: (index: number) => void;
};

export default function ProductImagePicker({
    urls,
    files,
    previews,
    disabled,
    canAdd,
    onFilesPicked,
    onRemoveUrl,
    onRemoveFile,
}: ProductImagePickerProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const tiles = [
        ...urls.map((url, index) => ({
            key: `url-${url}-${index}`,
            src: url,
            isNew: false,
            onRemove: () => onRemoveUrl(index),
        })),
        ...files.map((file, index) => ({
            key: `file-${file.name}-${file.lastModified}-${index}`,
            src: previews[index] ?? "",
            isNew: true,
            onRemove: () => onRemoveFile(index),
        })),
    ];
    const openPicker = () => inputRef.current?.click();

    return (
        <div
            onDragOver={(event) => {
                event.preventDefault();
                if (canAdd) setIsDragging(true);
            }}
            onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setIsDragging(false);
                }
            }}
            onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                if (canAdd && event.dataTransfer.files.length) {
                    onFilesPicked(event.dataTransfer.files);
                }
            }}
            className={cn(
                "rounded-lg border border-dashed transition-colors",
                isDragging ? "border-primary bg-primary/5" : "border-border",
                !canAdd && "opacity-60",
            )}
        >
            {tiles.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <ImagePlus className="size-6" aria-hidden />
                    </span>
                    <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium">Drag images here</p>
                        <p className="text-xs text-muted-foreground">or pick them from your device</p>
                    </div>
                    <Button type="button" variant="outline" disabled={!canAdd} onClick={openPicker}>
                        Choose images
                    </Button>
                </div>
            ) : (
                <ul className="grid grid-cols-3 gap-2 p-2">
                    {tiles.map((tile, index) => (
                        <li
                            key={tile.key}
                            className={cn(
                                "relative aspect-square overflow-hidden rounded-md border bg-muted",
                                index === 0 && "col-span-2 row-span-2",
                            )}
                        >
                            <Image
                                src={tile.src}
                                alt={`Product image ${index + 1}`}
                                fill
                                sizes="(max-width: 640px) 66vw, 40vw"
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute bottom-1 left-1 flex gap-1">
                                {index === 0 && (
                                    <span className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
                                        Cover
                                    </span>
                                )}
                                {tile.isNew && (
                                    <span className="rounded-md bg-background/90 px-2 py-1 text-xs">New</span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={tile.onRemove}
                                disabled={disabled}
                                aria-label={`Remove image ${index + 1}`}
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
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(event) => {
                    if (event.target.files) onFilesPicked(event.target.files);
                    event.target.value = "";
                }}
            />
        </div>
    );
}
