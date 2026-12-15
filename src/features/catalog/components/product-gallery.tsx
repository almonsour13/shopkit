"use client";

import { Card } from "@/shared/components/ui/card";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Product } from "@/shared/types";
import { ImageIcon } from "lucide-react";
import { useState } from "react";

type ProductGalleryProps = {
    product: Product;
    soldOut: boolean;
};

export default function ProductGallery({ product, soldOut }: ProductGalleryProps) {
    const [activeImage, setActiveImage] = useState(0);
    const images = (product.images ?? [])
        .map((img) => imageSrc(img))
        .filter((src): src is string => Boolean(src));
    const mainImage = images[activeImage] ?? images[0] ?? null;

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:sticky md:top-4">
            {/* The gallery image and overlays fill the frame, so Card spacing and its default ring are intentionally suppressed. */}
            <Card className="relative aspect-square gap-0 overflow-hidden p-0 ring-0">
                {mainImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={mainImage}
                        alt={product.name}
                        className={cn("h-full w-full object-cover", soldOut && "opacity-50")}
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                        <ImageIcon className="size-12 text-muted-foreground" aria-hidden />
                    </div>
                )}
                {soldOut && (
                    <span className="absolute left-3 top-3 rounded-md bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                        Sold out
                    </span>
                )}
                {images.length > 1 && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium tabular-nums shadow">
                        {activeImage + 1} / {images.length}
                    </span>
                )}
            </Card>

            {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {images.map((src, index) => (
                        <button
                            key={`${src}-${index}`}
                            type="button"
                            onClick={() => setActiveImage(index)}
                            aria-label={`Show image ${index + 1}`}
                            aria-pressed={index === activeImage}
                            className={cn(
                                "size-16 shrink-0 overflow-hidden rounded-md border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                index === activeImage
                                    ? "border-primary"
                                    : "border-transparent opacity-60 hover:opacity-100",
                            )}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt="" className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
