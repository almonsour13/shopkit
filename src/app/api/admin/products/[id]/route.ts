import {
    adminProductMutationSchema,
    findAdminProductByKey,
    updateAdminProduct,
} from "@/features/admin/product/server";
import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { NextRequest } from "next/server";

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
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await findAdminProductByKey(id);

        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404 },
            );
        }

        return json(product, { headers: NO_STORE });
    } catch (error) {
        console.error("GET /api/products/[id]:", error);

        return json(
            { message: "Failed to load product" },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body" },
            { status: 400, headers: NO_STORE },
        );
    }

    const parsed = adminProductMutationSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid product data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await updateAdminProduct(id, parsed.data);

        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        return json(product, { headers: NO_STORE });
    } catch (error) {
        console.error("PATCH /api/admin/products/[id]:", error);
        return json(
            {
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to update product",
            },
            { status: 500, headers: NO_STORE },
        );
    }
}
