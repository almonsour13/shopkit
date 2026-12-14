// works whether images are string[] or { url }[]
export function imageSrc(image: unknown): string | null {
    if (typeof image === "string") return image;
    if (
        image &&
        typeof image === "object" &&
        "url" in image &&
        typeof image.url === "string"
    ) {
        return image.url;
    }
    return null;
}
