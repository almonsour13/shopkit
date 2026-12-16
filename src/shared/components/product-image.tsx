import { Image } from "@/shared/components/image";
import { Card } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

type ProductImageProps = {
    src?: string | null;
    /** leave empty when a link or heading next to it already names the product */
    alt?: string;
    /** fades the image, e.g. when the product is sold out */
    dimmed?: boolean;
    /** sizing and shape: aspect ratio, width, rounding */
    className?: string;
    imgClassName?: string;
    sizes?: string;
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
    sizes = "160px",
    loading = "lazy",
    children,
}: ProductImageProps) {
    return (
        <Card
            className={cn(
                "relative flex aspect-square items-center border-0 justify-center overflow-hidden rounded-md bg-muted p-0",
                className,
            )}
        >
            <Image
                src={src}
                alt={alt}
                fill
                sizes={sizes}
                loading={loading}
                className={cn(
                    "h-full w-full object-cover",
                    dimmed && "opacity-50",
                    imgClassName,
                )}
            />
            {children}
        </Card>
    );
}
