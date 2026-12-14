import {
    adminProductMutationSchema,
    findAdminProductByKey,
    updateAdminProduct,
} from "@/features/admin/product/server";
import { requireAdmin } from "@/features/auth/session";
import { NextRequest, NextResponse } from "next/server";

interface RouteContext {
    params: Promise<{
        id: string; // product id or slug
    }>;
}
// admin product details
const NO_STORE = { "Cache-Control": "private, no-store" };
export async function GET(_request: NextRequest, { params }: RouteContext) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await findAdminProductByKey(id);

        if (!product) {
            return NextResponse.json(
                { message: "Product not found" },
                { status: 404 },
            );
        }

        return NextResponse.json(product, { headers: NO_STORE });
    } catch (error) {
        console.error("GET /api/products/[id]:", error);

        return NextResponse.json(
            { message: "Failed to load product" },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid JSON body" },
            { status: 400, headers: NO_STORE },
        );
    }

    const parsed = adminProductMutationSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Invalid product data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await updateAdminProduct(id, parsed.data);

        if (!product) {
            return NextResponse.json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        return NextResponse.json(product, { headers: NO_STORE });
    } catch (error) {
        console.error("PATCH /api/admin/products/[id]:", error);
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to update product",
            },
            { status: 500, headers: NO_STORE },
        );
    }
}
