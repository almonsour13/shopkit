import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

export async function uniqueSlug(
    base: string,
    exists: (slug: string) => Promise<boolean>,
    fallback = "item",
): Promise<string> {
    const root = slugify(base) || fallback;
    let slug = root;
    let suffix = 1;

    while (await exists(slug)) {
        suffix += 1;
        slug = `${root}-${suffix}`;
    }

    return slug;
}
