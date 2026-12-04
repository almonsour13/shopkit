export { cn } from "cn";

export function slugify(s: string) {
    return s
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
    let n = 1;

    while (await exists(slug)) {
        n += 1;
        slug = `${root}-${n}`;
    }

    return slug;
}
