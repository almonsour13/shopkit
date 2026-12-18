"use client";

import { Image } from "@/shared/components/image";
import { Card } from "@/shared/components/ui/card";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Product } from "@/shared/types";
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
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:sticky md:top-24">
            {/* The gallery image and overlays fill the frame, so Card spacing and its default ring are intentionally suppressed. */}
            <Card className="relative aspect-square gap-0 overflow-hidden p-0 ring-0">
                <Image
                    src={mainImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className={cn("h-full w-full object-cover", soldOut && "opacity-50")}
                />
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
                                "relative size-16 shrink-0 overflow-hidden rounded-md border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                index === activeImage
                                    ? "border-primary"
                                    : "border-transparent opacity-60 hover:opacity-100",
                            )}
                        >
                            <Image
                                src={src}
                                alt=""
                                fill
                                sizes="64px"
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
