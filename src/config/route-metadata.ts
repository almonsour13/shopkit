import type { Metadata } from "next";

export function createRouteMetadata(
    title: string,
    description: string,
): Metadata {
    return { title, description };
}
