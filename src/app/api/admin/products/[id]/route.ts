import { recordAudit } from "@/features/admin/audit-log/server";
import {
    AdminProductError,
    adminProductMutationSchema,
    findAdminProductByKey,
    updateAdminProduct,
} from "@/features/admin/product/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";

interface RouteContext {
    params: Promise<{
        id: string; // product id or slug
    }>;
}
// admin product details
const NO_STORE = { "Cache-Control": "private, no-store" };
export async function GET(_request: NextRequest, { params }: RouteContext) {
    const log = logger.child({ route: "GET /api/admin/products/:id" });
    const access = await requirePermission("products.view");
    if (!access.ok) return access.response;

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
        log.error("Failed to load product", { error });

        return json(
            { message: "Failed to load product" },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const log = logger.child({ route: "PATCH /api/admin/products/:id" });
    const access = await requirePermission("products.manage");
    if (!access.ok) return access.response;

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
        const product = await updateAdminProduct(
            id,
            parsed.data,
            access.admin.id,
        );

        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        await recordAudit(prisma, access.admin, {
            action: "product.updated",
            entityType: "Product",
            entityId: product.id,
            summary: `Updated product ${product.name} (${product.sku})`,
            metadata: { status: product.status, price: product.price },
        });

        log.info("Product updated", { productId: product.id, slug: product.slug });
        return json(product, { headers: NO_STORE });
    } catch (error) {
        if (error instanceof AdminProductError) {
            return json(
                { message: error.message },
                { status: error.status, headers: NO_STORE },
            );
        }
        log.error("Failed to update product", { error });
        return json(
            { message: "Failed to update product" },
            { status: 500, headers: NO_STORE },
        );
    }
}
