import { publicProductSelect, toPublicProduct } from "@/features/catalog/api/dto";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

interface RouteContext {
    params: Promise<{
        id: string; // product id or slug
    }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;

        const product = await prisma.product.findFirst({
            where: {
                status: "ACTIVE",
                deletedAt: null,
                OR: [{ id }, { slug: id }],
            },
            // allowlist: costPrice, sku, status, createdById, etc. are never selected
            select: publicProductSelect,
        });

        if (!product) {
            return NextResponse.json(
                { error: "Product not found" },
                { status: 404 },
            );
        }

        return NextResponse.json(toPublicProduct(product));
    } catch (error) {
        console.error("GET /api/products/[id]:", error);

        return NextResponse.json(
            { error: "Failed to load product" },
            { status: 500 },
        );
    }
}
