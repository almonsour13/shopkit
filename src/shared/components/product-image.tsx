"use client";

import { cn } from "@/shared/lib/utils";
import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { Card } from "@/shared/components/ui/card";

type ProductImageProps = {
    src?: string | null;
    /** leave empty when a link or heading next to it already names the product */
    alt?: string;
    /** fades the image, e.g. when the product is sold out */
    dimmed?: boolean;
    /** sizing and shape: aspect ratio, width, rounding */
    className?: string;
    imgClassName?: string;
    iconClassName?: string;
    loading?: "lazy" | "eager";
    /** overlays such as badges or buttons */
    children?: React.ReactNode;
};

export function ProductImage({
    src,
    alt = "",
    dimmed = false,
    className,
    imgClassName,
    iconClassName,
    loading = "lazy",
    children,
}: ProductImageProps) {
    // remembers which src failed, so a new src gets a fresh try
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;

    return (
        // The image fills the Card edge-to-edge, so its default vertical padding is intentionally removed.
        <Card
            className={cn(
                "relative flex aspect-square items-center justify-center overflow-hidden rounded-md bg-muted p-0",
                className,
            )}
        >
            {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src!}
                    alt={alt}
                    loading={loading}
                    decoding="async"
                    onError={() => setFailedSrc(src!)}
                    className={cn(
                        "h-full w-full object-cover",
                        dimmed && "opacity-50",
                        imgClassName,
                    )}
                />
            ) : (
                <ImageIcon
                    className={cn(
                        "size-8 text-muted-foreground",
                        iconClassName,
                    )}
                    aria-hidden
                />
            )}
            {children}
        </Card>
    );
}
