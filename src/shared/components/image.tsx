"use client";

import NextImage, { type ImageProps as NextImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";

const DEFAULT_FALLBACK_SRC = "/image-placeholder-abstract.svg";

type ImageProps = Omit<NextImageProps, "src"> & {
    src?: string | null;
    fallbackSrc?: string;
};

// Usage: <Image src={productImageUrl} alt={productName} fill sizes="160px" />
export function Image({
    src,
    fallbackSrc = DEFAULT_FALLBACK_SRC,
    className,
    onError,
    unoptimized,
    ...imageProps
}: ImageProps) {
    const requestedSrc = src || fallbackSrc;
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const displaySrc = failedSrc === requestedSrc ? fallbackSrc : requestedSrc;
    const isVector = displaySrc.split(/[?#]/, 1)[0].toLowerCase().endsWith(".svg");
    const shouldSkipOptimization =
        unoptimized ??
        (isVector || displaySrc.startsWith("blob:") || displaySrc.startsWith("data:"));

    return (
        <NextImage
            {...imageProps}
            src={displaySrc}
            className={cn(className)}
            unoptimized={shouldSkipOptimization}
            onError={(event) => {
                onError?.(event);
                if (displaySrc !== fallbackSrc) setFailedSrc(requestedSrc);
            }}
        />
    );
}
