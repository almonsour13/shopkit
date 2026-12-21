import { recordAudit } from "@/features/admin/audit-log/server";
import { categoryFormSchema } from "@/features/admin/category/schema";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client"; // adjust to your generator output
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { slugify } from "@/shared/lib/utils";

const select = {
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
    _count: { select: { products: { where: { deletedAt: null } } } },
} satisfies Prisma.CategorySelect;

const toItem = ({
    _count,
    ...category
}: Prisma.CategoryGetPayload<{ select: typeof select }>) => ({
    ...category,
    productCount: _count.products,
});

export async function POST(req: Request) {
    const log = logger.child({ route: "POST /api/admin/categories" });
    const access = await requirePermission("categories.manage");
    if (!access.ok) return access.response;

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

    // "!!!" slugifies to "", which can't be a URL
    const base = slugify(name);
    if (!base) {
        return json({ message: "Name must contain letters or numbers" }, 400);
    }

    try {
        // names are unique, and "apparel" and "Apparel" should count as the same
        const duplicate = await prisma.category.findFirst({
            where: { name: { equals: name, mode: "insensitive" } },
            select: { id: true },
        });
        if (duplicate) {
            return json(
                { message: "A category with this name already exists" },
                409,
            );
        }

        // different names can slug the same ("Apparel!" and "Apparel"), so add -2, -3...
        const taken = new Set(
            (
                await prisma.category.findMany({
                    where: { slug: { startsWith: base } },
                    select: { slug: true },
                })
            ).map((c) => c.slug),
        );
        let slug = base;
        for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;

        const category = await prisma.category.create({
            data: { name, slug },
            select,
        });

        await recordAudit(prisma, access.admin, {
            action: "category.created",
            entityType: "Category",
            entityId: category.id,
            summary: `Created category ${category.name}`,
            metadata: { slug: category.slug },
        });

        log.info("Category created", { categoryId: category.id, slug: category.slug });
        return json(toItem(category), 201);
    } catch (e) {
        // two admins creating the same category at once
        if (
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2002"
        ) {
            return json(
                { message: "That category already exists. Try again." },
                409,
            );
        }
        log.error("Failed to create category", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/categories" });
    const access = await requirePermission("categories.view");
    if (!access.ok) return access.response;

    try {
        const [rows, uncategorizedCount] = await Promise.all([
            prisma.category.findMany({
                select,
                orderBy: [{ name: "asc" }, { id: "asc" }],
            }),
            // Products left without a category, e.g. after deleting one.
            prisma.product.count({
                where: { categoryId: null, deletedAt: null },
            }),
        ]);

        // no CDN caching: admins must see new categories immediately
        return json({ items: rows.map(toItem), uncategorizedCount });
    } catch (e) {
        log.error("Failed to load categories", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
