import { findStoreProductByIdOrSlug } from "@/features/catalog/server";
import { json } from "@/server/infrastructure/http";
import { NextRequest } from "next/server";

interface RouteContext {
    params: Promise<{
        id: string; // product id or slug
    }>;
}

// public product details
export async function GET(_request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;

        const product = await findStoreProductByIdOrSlug(id);

        if (!product) {
            return json({ message: "Product not found" }, 404);
        }

        const { price, images, ...rest } = product;

        return json({
            ...rest,
            price: price.toNumber(),
            images: images.map((image) => image.url), // string[], as the UI expects
        });
    } catch (error) {
        console.error("GET /api/products/[id]:", error);

        return json({ message: "Failed to load product" }, 500);
    }
}
