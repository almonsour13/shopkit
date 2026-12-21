import { recordAudit } from "@/features/admin/audit-log/server";
import {
    AdminProductError,
    adminProductMutationSchema,
    adminProductToMutationInput,
    adminProductVariantSchema,
    findAdminProductByKey,
    updateAdminProduct,
} from "@/features/admin/product/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";

interface RouteContext {
    params: Promise<{ id: string }>;
}

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(_request: NextRequest, { params }: RouteContext) {
    const log = logger.child({ route: "GET /api/admin/products/:id/variants" });
    const access = await requirePermission("products.view");
    if (!access.ok) return access.response;

    try {
        const { id } = await params;
        const product = await findAdminProductByKey(id);
        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }
        return json({ items: product.variants }, { headers: NO_STORE });
    } catch (error) {
        log.error("Failed to load product variants", { error });
        return json(
            { message: "Failed to load product variants" },
            { status: 500, headers: NO_STORE },
        );
    }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
    const log = logger.child({ route: "POST /api/admin/products/:id/variants" });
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

    const parsed = adminProductVariantSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid variant data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await findAdminProductByKey(id);
        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        const input = adminProductToMutationInput(product);
        const next = adminProductMutationSchema.parse({
            ...input,
            variants: [...input.variants, parsed.data],
        });
        const saved = await updateAdminProduct(id, next, access.admin.id);
        if (!saved) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        const created = saved.variants.find(
            (variant) =>
                !product.variants.some((existing) => existing.id === variant.id),
        );
        if (!created) {
            return json(
                { message: "Failed to create variant" },
                { status: 500, headers: NO_STORE },
            );
        }

        await recordAudit(prisma, access.admin, {
            action: "product.updated",
            entityType: "Product",
            entityId: product.id,
            summary: `Added variant ${created.label} to ${product.name} (${created.sku})`,
            metadata: { variantId: created.id, sku: created.sku },
        });

        log.info("Variant created", {
            productId: product.id,
            variantId: created.id,
        });
        return json(created, { status: 201, headers: NO_STORE });
    } catch (error) {
        if (error instanceof AdminProductError) {
            return json(
                { message: error.message },
                { status: error.status, headers: NO_STORE },
            );
        }
        log.error("Failed to create variant", { error });
        return json(
            { message: "Failed to create variant" },
            { status: 500, headers: NO_STORE },
        );
    }
}
