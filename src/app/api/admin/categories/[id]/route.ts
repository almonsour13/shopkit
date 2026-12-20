import { recordAudit } from "@/features/admin/audit-log/server";
import { categoryFormSchema } from "@/features/admin/category/schema";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client"; // adjust to your generator output
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

type Ctx = { params: Promise<{ id: string }> };

const select = {
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
    _count: { select: { products: { where: { deletedAt: null } } } },
} satisfies Prisma.CategorySelect;

const isCode = (e: unknown, code: string) =>
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function PATCH(req: Request, { params }: Ctx) {
    const log = logger.child({ route: "PATCH /api/admin/categories/:id" });
    const access = await requirePermission("categories.manage");
    if (!access.ok) return access.response;

    const { id } = await params;
    const parsed = categoryFormSchema.safeParse(
        await req.json().catch(() => null),
    );
    if (!parsed.success) {
        return json(
            { message: parsed.error.issues[0]?.message ?? "Invalid data" },
            400,
        );
    }
    const name = parsed.data.name.trim();

    try {
        // same case-insensitive rule as create, ignoring the category itself
        const duplicate = await prisma.category.findFirst({
            where: {
                id: { not: id },
                name: { equals: name, mode: "insensitive" },
            },
            select: { id: true },
        });
        if (duplicate) {
            return json(
                { message: "A category with this name already exists" },
                409,
            );
        }

        const existing = await prisma.category.findUnique({
            where: { id },
            select: { name: true },
        });
        if (!existing) return json({ message: "Category not found" }, 404);

        // the slug is left alone on purpose, so storefront links keep working
        const { _count, ...category } = await prisma.category.update({
            where: { id },
            data: { name },
            select,
        });

        await recordAudit(prisma, access.admin, {
            action: "category.updated",
            entityType: "Category",
            entityId: category.id,
            summary: `Renamed category ${existing.name} to ${category.name}`,
            metadata: { from: existing.name, to: category.name },
        });

        log.info("Category updated", { categoryId: category.id });
        return json({ ...category, productCount: _count.products });
    } catch (e) {
        if (isCode(e, "P2025")) {
            return json({ message: "Category not found" }, 404);
        }
        if (isCode(e, "P2002")) {
            return json(
                { message: "A category with this name already exists" },
                409,
            );
        }
        log.error("Failed to update category", { error: e, categoryId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function DELETE(_req: Request, { params }: Ctx) {
    const log = logger.child({ route: "DELETE /api/admin/categories/:id" });
    const access = await requirePermission("categories.manage");
    if (!access.ok) return access.response;

    const { id } = await params;

    try {
        const existing = await prisma.category.findUnique({
            where: { id },
            select: { id: true, name: true, slug: true },
        });
        if (!existing) return json({ message: "Category not found" }, 404);

        // Product.category uses onDelete: SetNull, so products become uncategorized
        await prisma.category.delete({ where: { id } });

        await recordAudit(prisma, access.admin, {
            action: "category.deleted",
            entityType: "Category",
            entityId: existing.id,
            summary: `Deleted category ${existing.name}`,
            metadata: { slug: existing.slug },
        });

        log.info("Category deleted", { categoryId: id });
        return json({ ok: true });
    } catch (e) {
        if (isCode(e, "P2025")) {
            return json({ message: "Category not found" }, 404);
        }
        log.error("Failed to delete category", { error: e, categoryId: id });
        return json({ message: "Something went wrong" }, 500);
    }
}
