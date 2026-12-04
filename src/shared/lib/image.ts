// works whether images are string[] or { url }[]
export function imageSrc(img: unknown): string | null {
    if (typeof img === "string") return img;
    if (
        img &&
        typeof img === "object" &&
        "url" in img &&
        typeof img.url === "string"
    ) {
        return img.url;
    }
    return null;
}
