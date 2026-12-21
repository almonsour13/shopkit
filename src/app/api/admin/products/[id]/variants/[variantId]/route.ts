import { recordAudit } from "@/features/admin/audit-log/server";
import {
    AdminProductError,
    adminProductMutationSchema,
    adminProductToMutationInput,
    adminProductVariantPatchSchema,
    findAdminProductByKey,
    updateAdminProduct,
} from "@/features/admin/product/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";

interface RouteContext {
    params: Promise<{ id: string; variantId: string }>;
}

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const log = logger.child({
        route: "PATCH /api/admin/products/:id/variants/:variantId",
    });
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

    const parsed = adminProductVariantPatchSchema.safeParse(body);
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
        const { id, variantId } = await params;
        const product = await findAdminProductByKey(id);
        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }
        const existing = product.variants.find(
            (variant) => variant.id === variantId,
        );
        if (!existing) {
            return json(
                { message: "Variant not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        const input = adminProductToMutationInput(product);
        const next = adminProductMutationSchema.parse({
            ...input,
            variants: input.variants.map((variant) =>
                variant.id === variantId
                    ? { ...variant, ...parsed.data, id: variantId }
                    : variant,
            ),
        });
        const saved = await updateAdminProduct(id, next, access.admin.id);
        const updated = saved?.variants.find(
            (variant) => variant.id === variantId,
        );
        if (!saved || !updated) {
            return json(
                { message: "Variant not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        await recordAudit(prisma, access.admin, {
            action: "product.updated",
            entityType: "Product",
            entityId: product.id,
            summary: `Updated variant ${updated.label} of ${product.name} (${updated.sku})`,
            metadata: {
                variantId: updated.id,
                sku: updated.sku,
                stocks: updated.stocks,
            },
        });

        return json(updated, { headers: NO_STORE });
    } catch (error) {
        if (error instanceof AdminProductError) {
            return json(
                { message: error.message },
                { status: error.status, headers: NO_STORE },
            );
        }
        log.error("Failed to update variant", { error });
        return json(
            { message: "Failed to update variant" },
            { status: 500, headers: NO_STORE },
        );
    }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
    const log = logger.child({
        route: "DELETE /api/admin/products/:id/variants/:variantId",
    });
    const access = await requirePermission("products.manage");
    if (!access.ok) return access.response;

    try {
        const { id, variantId } = await params;
        const product = await findAdminProductByKey(id);
        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }
        const existing = product.variants.find(
            (variant) => variant.id === variantId,
        );
        if (!existing) {
            return json(
                { message: "Variant not found" },
                { status: 404, headers: NO_STORE },
            );
        }
        if (product.variants.length <= 1) {
            return json(
                {
                    message:
                        "A product needs at least one variant. Add another variant before deleting this one.",
                },
                { status: 409, headers: NO_STORE },
            );
        }

        const input = adminProductToMutationInput(product);
        const next = adminProductMutationSchema.parse({
            ...input,
            variants: input.variants.filter(
                (variant) => variant.id !== variantId,
            ),
        });
        const saved = await updateAdminProduct(id, next, access.admin.id);
        if (!saved) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
        }

        await recordAudit(prisma, access.admin, {
            action: "product.updated",
            entityType: "Product",
            entityId: product.id,
            summary: `Deleted variant ${existing.label} of ${product.name} (${existing.sku})`,
            metadata: { variantId: existing.id, sku: existing.sku },
        });

        return json(
            { id: variantId, deleted: true },
            { headers: NO_STORE },
        );
    } catch (error) {
        if (error instanceof AdminProductError) {
            return json(
                { message: error.message },
                { status: error.status, headers: NO_STORE },
            );
        }
        log.error("Failed to delete variant", { error });
        return json(
            { message: "Failed to delete variant" },
            { status: 500, headers: NO_STORE },
        );
    }
}
