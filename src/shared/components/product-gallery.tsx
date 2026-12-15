"use client";

import { ProductImage } from "@/shared/components/product-image";
import { cn } from "@/shared/lib/utils";
import { useRef, useState } from "react";

type ProductGalleryProps = {
    images: string[];
    /** the product name */
    alt: string;
    soldOut?: boolean;
    className?: string;
};

export function ProductGallery({
    images,
    alt,
    soldOut = false,
    className,
}: ProductGalleryProps) {
    const [active, setActive] = useState(0);
    const thumbs = useRef<(HTMLButtonElement | null)[]>([]);

    const count = images.length;
    const multiple = count > 1;
    // stays valid even if the list shrinks (parent also re-keys per product)
    const index = Math.min(active, Math.max(0, count - 1));

    const goTo = (next: number) => {
        const target = (next + count) % count;
        setActive(target);
        thumbs.current[target]?.scrollIntoView({
            block: "nearest",
            inline: "nearest",
            behavior: "smooth",
        });
    };

    return (
        <div className={cn("flex flex-col gap-3", className)}>
            {/* main image: the focal point */}
            <ProductImage
                src={images[index]}
                alt={alt}
                dimmed={soldOut}
                loading="eager"
                className="group aspect-square w-full"
                iconClassName="size-12"
            >
                {soldOut && (
                    <span className="absolute left-3 top-3 rounded-md bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                        Sold out
                    </span>
                )}
            </ProductImage>

            {/* thumbnails: secondary, the active one stands out */}
            {multiple && (
                <div className="flex gap-2 overflow-x-auto">
                    {images.map((src, i) => {
                        const isActive = i === index;
                        return (
                            <button
                                key={`${src}-${i}`}
                                ref={(el) => {
                                    thumbs.current[i] = el;
                                }}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Show image ${i + 1} of ${count}`}
                                aria-pressed={isActive}
                                className={cn(
                                    "size-16 shrink-0 overflow-hidden rounded-md border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    i === active
                                        ? "border-primary"
                                        : "border-transparent opacity-70 hover:opacity-100",
                                )}
                            >
                                <ProductImage
                                    src={src}
                                    className="size-16"
                                    iconClassName="size-5"
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
