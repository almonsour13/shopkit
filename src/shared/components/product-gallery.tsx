"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

import { Image } from "@/shared/components/image";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";

type ProductGalleryProps = {
    images: string[];
    /** the product name */
    alt: string;
    soldOut?: boolean;
    className?: string;
};

const SWIPE_DISTANCE = 40;

export function ProductGallery({
    images,
    alt,
    soldOut = false,
    className,
}: ProductGalleryProps) {
    const [activeImage, setActiveImage] = useState(0);
    const touchStartX = useRef<number | null>(null);
    const productImages = (images ?? [])
        .map((img) => imageSrc(img))
        .filter((src): src is string => Boolean(src));
    // stays valid if the image list shrinks without remounting the gallery
    const activeIndex = Math.min(
        activeImage,
        Math.max(0, productImages.length - 1),
    );
    const mainImage = productImages[activeIndex] ?? null;
    const multiple = productImages.length > 1;

    // New: previous / next, arrow keys and swipe. Thumbnails were the only way
    // to change the photo, which is awkward on a phone.
    const step = (direction: 1 | -1) =>
        setActiveImage(
            (current) =>
                (current + direction + productImages.length) %
                productImages.length,
        );

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!multiple) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
        }
        if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
        }
    };

    const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        const start = touchStartX.current;
        touchStartX.current = null;
        if (!multiple || start === null) return;

        const distance = event.changedTouches[0].clientX - start;
        if (Math.abs(distance) >= SWIPE_DISTANCE) step(distance < 0 ? 1 : -1);
    };

    return (
        <div className={cn("flex flex-col gap-3", className)}>
            <Card
                className="relative aspect-square gap-0 overflow-hidden bg-muted p-0 ring-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                // keyboard focus only when there is more than one photo to move through
                tabIndex={multiple ? 0 : undefined}
                role={multiple ? "group" : undefined}
                aria-roledescription={multiple ? "carousel" : undefined}
                aria-label={multiple ? `${alt} photos` : undefined}
                onKeyDown={onKeyDown}
                onTouchStart={(event) => {
                    touchStartX.current = event.touches[0].clientX;
                }}
                onTouchEnd={onTouchEnd}
            >
                <Image
                    src={mainImage}
                    alt={alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="eager"
                    className={cn(
                        "h-full w-full object-cover",
                        soldOut && "opacity-50",
                    )}
                />
                {soldOut && (
                    <span className="absolute left-3 top-3 rounded-md bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                        Sold out
                    </span>
                )}
                {multiple && (
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon-lg"
                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/90 shadow"
                            aria-label="Previous photo"
                            onClick={() => step(-1)}
                        >
                            <ChevronLeft aria-hidden />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon-lg"
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/90 shadow"
                            aria-label="Next photo"
                            onClick={() => step(1)}
                        >
                            <ChevronRight aria-hidden />
                        </Button>
                        <span
                            className="absolute bottom-3 right-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium tabular-nums shadow"
                            aria-live="polite"
                        >
                            {activeIndex + 1} / {productImages.length}
                        </span>
                    </>
                )}
            </Card>

            {multiple && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {productImages.map((src, index) => (
                        <button
                            key={`${src}-${index}`}
                            type="button"
                            onClick={() => setActiveImage(index)}
                            aria-label={`Show image ${index + 1}`}
                            aria-pressed={index === activeIndex}
                            className={cn(
                                "relative size-16 shrink-0 overflow-hidden rounded-md border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                index === activeIndex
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
