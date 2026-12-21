import { faker } from "@faker-js/faker";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import {
    OrderSource,
    OrderStatus,
    Prisma,
    PrismaClient,
    ProductStatus,
    StockMovementType,
} from "../src/generated/prisma/client";
import {
    PERMISSIONS,
    SUPER_ADMIN_ROLE_SLUG,
    SYSTEM_ROLES,
} from "../src/shared/lib/permissions";

/* ------------------------------ config ------------------------------ */

const {
    DATABASE_URL,
    ADMIN_NAME = "Administrator",
    ADMIN_USERNAME,
    ADMIN_PASSWORD,
    ADMIN_RESET_PASSWORD,
    SEED_CATEGORIES,
    SEED_PRODUCTS_PER_CATEGORY,
    SEED_ORDERS,
    SEED_FAKER_SEED,
    ALLOW_SEED_IN_PRODUCTION,
    NEXT_PUBLIC_STORE_NAME,
    NEXT_PUBLIC_SHOP_NAME, // legacy name, still honored
} = process.env;

if (!DATABASE_URL) throw new Error("DATABASE_URL is not defined.");

if (
    process.env.NODE_ENV === "production" &&
    ALLOW_SEED_IN_PRODUCTION !== "true"
) {
    throw new Error(
        "Refusing to seed in production. Set ALLOW_SEED_IN_PRODUCTION=true to override.",
    );
}

const SHOP_NAME =
    NEXT_PUBLIC_STORE_NAME?.trim() || NEXT_PUBLIC_SHOP_NAME?.trim() || "ShopKit";
// faker.commerce.department() has about 20 distinct values, so cap at 20
const CATEGORY_COUNT = Math.min(Math.max(Number(SEED_CATEGORIES) || 8, 1), 20);
const PRODUCTS_PER_CATEGORY = Number(SEED_PRODUCTS_PER_CATEGORY) || 8;
// SEED_ORDERS=0 turns order seeding off; default is 40 sample orders
const ORDER_COUNT = SEED_ORDERS === undefined ? 40 : Number(SEED_ORDERS) || 0;
const RESET = process.argv.includes("--reset"); // delete previously seeded products first
const ADD_ORDERS = process.argv.includes("--add-orders"); // append orders even if some exist
const RESET_ADMIN_PASSWORD = ADMIN_RESET_PASSWORD === "true";

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});

// Same output on every run, so re-running the seed finds the same categories
// and SKUs and skips them. Set SEED_FAKER_SEED to get a different data set.
faker.seed(Number(SEED_FAKER_SEED) || 20261203);

/* ------------------------------ helpers ----------------------------- */

// Slugs are VarChar(80) in the schema, so cap the length.
const slugify = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 80)
        .replace(/-$/, "");

const roundTo5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------- data ------------------------------- */

type CategorySeed = {
    name: string;
    slug: string;
    /** 3-letter SKU prefix, unique per category */
    prefix: string;
    /** cost price range in PHP */
    cost: [number, number];
};

// Random categories from faker, each with its own random price range.
function buildCategories(count: number): CategorySeed[] {
    const names = faker.helpers.uniqueArray(
        () => faker.commerce.department(),
        count,
    );

    const usedPrefixes = new Set<string>();

    return names.map((name) => {
        // first three letters of the name, bumped until the prefix is unique
        const letters = name.replace(/[^a-z]/gi, "").toUpperCase();
        const base = letters.slice(0, 3).padEnd(3, "X");
        let prefix = base;
        for (let n = 0; usedPrefixes.has(prefix); n++) {
            prefix = base.slice(0, 2) + String.fromCharCode(65 + (n % 26));
        }
        usedPrefixes.add(prefix);

        const min = roundTo5(faker.number.int({ min: 50, max: 1500 }));
        const max = roundTo5(min * faker.number.int({ min: 3, max: 20 }));

        return { name, slug: slugify(name), prefix, cost: [min, max] };
    });
}

const categories = buildCategories(CATEGORY_COUNT);

/* ---------------------------- stock helpers ---------------------------- */

// Mix of sold out, low and healthy stock so every UI state can be tested.
// "Low" means 1..lowStockAt, matching the product's own threshold.
function randomStock(lowStockAt: number) {
    const bucket = faker.helpers.weightedArrayElement([
        { weight: 1, value: "out" as const },
        { weight: 2, value: "low" as const },
        { weight: 7, value: "normal" as const },
    ]);

    if (bucket === "out") return 0;
    if (bucket === "low") return faker.number.int({ min: 1, max: lowStockAt });
    return faker.number.int({ min: lowStockAt + 5, max: 100 });
}

function randomStatus() {
    return faker.helpers.weightedArrayElement([
        { weight: 8, value: ProductStatus.ACTIVE },
        { weight: 1, value: ProductStatus.DRAFT },
        { weight: 1, value: ProductStatus.ARCHIVED },
    ]);
}

// ProductImage and StockMovement rows are created after their product,
// so keep them separate from the product data.
type ImageSeed = {
    url: string;
    alt: string;
    width: number;
    height: number;
    position: number;
};

type MovementSeed = {
    type: StockMovementType;
    delta: number;
    stockAfter: number;
    note: string | null;
    createdAt: Date;
};

type VariantSeed = {
    sku: string;
    label: string;
    options: Record<string, string> | null;
    combinationKey: string | null;
    price: number;
    costPrice: number;
    stocks: number;
    lowStockAt: number;
    position: number;
    movements: MovementSeed[]; // filled in after all stock totals are known
};

type ProductSeed = {
    sku: string; // base SKU used to build product and variant SKUs
    data: Prisma.ProductCreateManyInput;
    images: ImageSeed[];
    variants: VariantSeed[];
};

// Option values used for products that have several variants.
const VARIANT_OPTION_TEMPLATES: Array<Record<string, string[]>> = [
    { Size: ["Small", "Medium", "Large", "Extra Large"] },
    { Color: ["Black", "White", "Blue", "Red"] },
    {
        Size: ["Small", "Medium", "Large"],
        Color: ["Black", "White", "Blue"],
    },
];

// canonical option key: sorted "name:value" pairs joined by "|"
const variantCombinationKey = (options: Record<string, string>) =>
    Object.keys(options)
        .sort()
        .map((key) => `${key}:${options[key]}`)
        .join("|");

function buildVariants(
    category: CategorySeed,
    baseSku: string,
    price: number,
    costPrice: number,
    withVariants: boolean,
): VariantSeed[] {
    if (!withVariants) {
        const lowStockAt = faker.helpers.arrayElement([3, 5, 5, 10]);
        return [
            {
                sku: baseSku,
                label: "Default",
                options: null,
                combinationKey: null,
                price,
                costPrice,
                stocks: randomStock(lowStockAt),
                lowStockAt,
                position: 0,
                movements: [],
            },
        ];
    }

    const template = faker.helpers.arrayElement(VARIANT_OPTION_TEMPLATES);
    const optionNames = Object.keys(template);
    const valueLists = optionNames.map((name) =>
        faker.helpers.arrayElements(
            template[name]!,
            faker.number.int({ min: 2, max: template[name]!.length }),
        ),
    );

    // cartesian product of the chosen option values
    const combinations: Array<Record<string, string>> = valueLists.reduce<
        Array<Record<string, string>>
    >(
        (acc, values, index) =>
            acc.flatMap((combo) =>
                values.map((value) => ({
                    ...combo,
                    [optionNames[index]!]: value,
                })),
            ),
        [{}],
    );

    // small upcharge per option so variants do not all cost the same
    return combinations.map((options, index) => {
        const lowStockAt = faker.helpers.arrayElement([3, 5, 5, 10]);
        const upcharge = roundTo5(
            index * faker.number.int({ min: 0, max: 10 }),
        );
        return {
            sku: `${baseSku}-${String(index + 1).padStart(2, "0")}`,
            label: Object.values(options).join(" · "),
            options,
            combinationKey: variantCombinationKey(options),
            price: price + upcharge,
            costPrice,
            stocks: randomStock(lowStockAt),
            lowStockAt,
            position: index,
            movements: [],
        };
    });
}

function buildProduct(
    category: CategorySeed,
    categoryId: string,
    adminId: string,
    index: number,
): ProductSeed {
    const sku = `${category.prefix}-${String(index + 1).padStart(4, "0")}`;

    // lorem ipsum title and description
    const name = capitalize(faker.lorem.words({ min: 2, max: 4 }));
    const slug = slugify(`${name}-${sku}`);

    const costPrice = roundTo5(
        faker.number.int({ min: category.cost[0], max: category.cost[1] }),
    );
    const price = Math.max(
        costPrice + 5,
        roundTo5(costPrice * faker.number.float({ min: 1.2, max: 1.6 })),
    );

    const highlights = Array.from(
        { length: faker.number.int({ min: 2, max: 4 }) },
        () => capitalize(faker.lorem.words({ min: 3, max: 6 })),
    );
    const description = [
        faker.lorem.paragraph({ min: 2, max: 4 }),
        "",
        ...highlights.map((h) => `• ${h}`),
    ].join("\n");

    const status = randomStatus();
    // 80% of products get configurable options (size / color), while
    // the remaining 20% stay as simple products with a single Default variant.
    // This deterministic pattern keeps the same distribution on every seed run.
    const withVariants = index % 5 !== 4;
    const variants = buildVariants(
        category,
        sku,
        price,
        costPrice,
        withVariants,
    );
    const totalStock = variants.reduce(
        (sum, variant) => sum + variant.stocks,
        0,
    );

    // only products customers can actually buy get featured
    const featured =
        status === ProductStatus.ACTIVE &&
        totalStock > 0 &&
        faker.datatype.boolean({ probability: 0.2 });

    // placeholder photos (replace with real uploads later); position 0 = cover
    const images: ImageSeed[] = Array.from(
        { length: faker.number.int({ min: 1, max: 3 }) },
        (_, n) => ({
            url: `https://picsum.photos/seed/${slug}-${n + 1}/800/800`,
            alt: n === 0 ? name : `${name} (view ${n + 1})`,
            width: 800,
            height: 800,
            position: n,
        }),
    );

    return {
        sku,
        data: {
            slug,
            name,
            description,
            featured,
            status,
            categoryId,
            createdById: adminId,
            minPrice: Math.min(...variants.map((variant) => variant.price)),
        },
        images,
        variants,
    };
}

// Builds a stock history whose last `stockAfter` equals the product's stock:
// an opening restock, some sales, and sometimes a later restock.
// The running total never goes negative.
function buildMovements(finalStock: number): MovementSeed[] {
    const MAX_SOLD = 30;

    // Units sold since the first restock. Sold-out products must have sold something.
    const sold =
        finalStock === 0
            ? faker.number.int({ min: 1, max: MAX_SOLD })
            : (faker.helpers.maybe(
                  () => faker.number.int({ min: 1, max: MAX_SOLD }),
                  { probability: 0.6 },
              ) ?? 0);

    // Split `sold` into 1-3 sales, each at least 1 unit.
    const saleCount = Math.min(sold, faker.number.int({ min: 1, max: 3 }));
    const sales: number[] = [];
    let left = sold;
    for (let i = 0; i < saleCount; i++) {
        const slotsAfter = saleCount - i - 1;
        const part =
            slotsAfter === 0
                ? left
                : faker.number.int({ min: 1, max: left - slotsAfter });
        sales.push(part);
        left -= part;
    }

    // Sometimes part of the stock arrives in a second delivery after the sales.
    const lateRestock =
        finalStock >= 2 && faker.datatype.boolean({ probability: 0.4 })
            ? Math.floor(finalStock * 0.4)
            : 0;
    const firstRestock = sold + finalStock - lateRestock; // always > 0

    const steps: Pick<MovementSeed, "type" | "delta" | "note">[] = [
        {
            type: StockMovementType.RESTOCK,
            delta: firstRestock,
            note: "Opening stock",
        },
        ...sales.map((n) => ({
            type: StockMovementType.SALE,
            delta: -n,
            note: null,
        })),
    ];
    if (lateRestock > 0) {
        steps.push({
            type: StockMovementType.RESTOCK,
            delta: lateRestock,
            note: capitalize(faker.lorem.words({ min: 2, max: 4 })),
        });
    }

    // Oldest first, spread over the last 60 days.
    const dates = faker.helpers
        .multiple(() => faker.date.recent({ days: 60 }), {
            count: steps.length,
        })
        .sort((a, b) => a.getTime() - b.getTime());

    let running = 0;
    return steps.map((step, i) => {
        running += step.delta;
        return { ...step, stockAfter: running, createdAt: dates[i] };
    });
}

/* ------------------------------- seeds ------------------------------ */

// Keeps the Permission table and the built-in roles in step with the code.
// Custom edits to non-super roles are preserved; only missing pieces are added.
async function seedAccessControl() {
    for (const [index, permission] of PERMISSIONS.entries()) {
        await prisma.permission.upsert({
            where: { key: permission.key },
            update: {
                group: permission.group,
                label: permission.label,
                description: permission.description,
                sortOrder: index + 1,
            },
            create: {
                id: `perm_${permission.key.replace(".", "_")}`,
                key: permission.key,
                group: permission.group,
                label: permission.label,
                description: permission.description,
                sortOrder: index + 1,
            },
        });
    }

    for (const role of SYSTEM_ROLES) {
        const existing = await prisma.role.findUnique({
            where: { slug: role.slug },
            select: { id: true },
        });

        const savedRole = await prisma.role.upsert({
            where: { slug: role.slug },
            update: {
                name: role.name,
                description: role.description,
                isSystem: true,
            },
            create: {
                id: `role_${role.slug.replace(/-/g, "_")}`,
                slug: role.slug,
                name: role.name,
                description: role.description,
                isSystem: true,
            },
        });

        // Seed permissions for new roles, and keep Super Admin complete so the
        // store can never lose access to its own access control screens.
        if (!existing || role.slug === SUPER_ADMIN_ROLE_SLUG) {
            await prisma.$transaction([
                prisma.rolePermission.deleteMany({
                    where: { roleId: savedRole.id },
                }),
                prisma.rolePermission.createMany({
                    data: role.permissions.map((key) => ({
                        roleId: savedRole.id,
                        permissionId: `perm_${key.replace(".", "_")}`,
                    })),
                    skipDuplicates: true,
                }),
            ]);
        }
    }

    console.log("Access control ready (permissions and roles).");
}

async function seedAdmin() {
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
        throw new Error(
            "ADMIN_USERNAME and ADMIN_PASSWORD must be defined in .env",
        );
    }
    if (ADMIN_PASSWORD.length < 8) {
        throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
    }

    // usernames are stored lowercase (a CHECK constraint enforces it)
    const username = ADMIN_USERNAME.trim().toLowerCase();
    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const superAdminRole = await prisma.role.findUnique({
        where: { slug: SUPER_ADMIN_ROLE_SLUG },
        select: { id: true },
    });

    const admin = await prisma.user.upsert({
        where: { username },
        // an existing admin keeps their password unless ADMIN_RESET_PASSWORD=true
        update: {
            name: ADMIN_NAME,
            isAdmin: true,
            isActive: true,
            roleId: superAdminRole?.id,
            ...(RESET_ADMIN_PASSWORD ? { password } : {}),
        },
        create: {
            name: ADMIN_NAME,
            username,
            password,
            isAdmin: true,
            roleId: superAdminRole?.id,
        },
    });

    console.log(`Admin ready: ${admin.username}`);
    return admin;
}

async function seedCategories() {
    const ids = new Map<string, string>();

    for (const [index, { name, slug }] of categories.entries()) {
        const category = await prisma.category.upsert({
            where: { slug },
            update: { name }, // sortOrder is left alone, so admin reordering sticks
            create: { name, slug, sortOrder: index },
        });
        ids.set(slug, category.id);

        // Placeholder image, only where none is set, so images uploaded
        // from the admin panel are never overwritten.
        await prisma.category.updateMany({
            where: { id: category.id, imageUrl: null },
            data: {
                imageUrl: `https://picsum.photos/seed/category-${slug}/600/400`,
            },
        });
    }

    console.log(`Categories ready: ${ids.size}`);
    return ids;
}

async function seedProducts(adminId: string, categoryIds: Map<string, string>) {
    if (RESET) {
        const seeded: Prisma.ProductWhereInput = {
            // seeded products always have a slug that ends with their base SKU
            OR: categories.flatMap((c) =>
                Array.from({ length: PRODUCTS_PER_CATEGORY }, (_, i) => ({
                    slug: {
                        endsWith: `-${c.prefix}-${String(i + 1).padStart(4, "0")}`,
                    },
                })),
            ),
        };

        // Stock movements use onDelete: Restrict, so they must go first.
        // Images are removed with their product (Cascade); order items keep
        // their snapshot (productId is set to null).
        const movements = await prisma.stockMovement.deleteMany({
            where: { variant: { product: seeded } },
        });
        const { count } = await prisma.product.deleteMany({ where: seeded });
        console.log(
            `Reset: removed ${count} previously seeded products and ${movements.count} stock movements`,
        );
    }

    const seeds = categories.flatMap((category) => {
        const categoryId = categoryIds.get(category.slug);
        if (!categoryId)
            throw new Error(`Category not found: ${category.slug}`);

        return Array.from({ length: PRODUCTS_PER_CATEGORY }, (_, i) =>
            buildProduct(category, categoryId, adminId, i),
        );
    });

    // One transaction: a product never ends up without its variants, images
    // or history.
    const { created, existing, variantsCreated } = await prisma.$transaction(
        async (tx) => {
            // existing slugs are skipped (and so are their variants, images and
            // movements), so admin edits are never overwritten or duplicated
            const found = await tx.product.findMany({
                where: { slug: { in: seeds.map((s) => s.data.slug) } },
                select: { slug: true },
            });
            const existingSlugs = new Set(found.map((p) => p.slug));
            const fresh = seeds.filter((s) => !existingSlugs.has(s.data.slug!));

            if (fresh.length === 0) {
                return {
                    created: 0,
                    existing: existingSlugs.size,
                    variantsCreated: 0,
                };
            }

            let variantCount = 0;
            for (const seed of fresh) {
                // each variant has its own movement history, ending at its stock
                for (const variant of seed.variants) {
                    variant.movements = buildMovements(variant.stocks);
                }
                const firstMovementAt = Math.min(
                    ...seed.variants.flatMap((variant) =>
                        variant.movements.map((m) => m.createdAt.getTime()),
                    ),
                );
                // the product can't be older than its first movement
                seed.data.createdAt = new Date(firstMovementAt);

                const productId = randomSeedId();
                await tx.product.create({
                    data: { id: productId, ...seed.data },
                });

                const variantIds = new Map<string, string>();
                for (const variant of seed.variants) {
                    const variantId = randomSeedId();
                    variantIds.set(variant.sku, variantId);
                    await tx.productVariant.create({
                        data: {
                            id: variantId,
                            productId,
                            sku: variant.sku,
                            label: variant.label,
                            options: variant.options ?? undefined,
                            combinationKey: variant.combinationKey,
                            price: variant.price,
                            costPrice: variant.costPrice,
                            stocks: variant.stocks,
                            lowStockAt: variant.lowStockAt,
                            position: variant.position,
                        },
                    });
                    variantCount++;
                }

                await tx.productImage.createMany({
                    data: seed.images.map((image) => ({ productId, ...image })),
                });

                await tx.stockMovement.createMany({
                    data: seed.variants.flatMap((variant) =>
                        variant.movements.map((m) => ({
                            variantId: variantIds.get(variant.sku)!,
                            createdById: adminId,
                            ...m,
                        })),
                    ),
                });
            }

            return {
                created: fresh.length,
                existing: existingSlugs.size,
                variantsCreated: variantCount,
            };
        },
        { timeout: 60_000 },
    );

    console.log(
        `Products: ${created} created (${variantsCreated} variants), ${existing} already existed`,
    );
}

// Prisma's cuid() is generated by the client; plain inserts in this seed need
// compatible unique ids, so reuse the same shape with a random suffix.
function randomSeedId() {
    return `c${faker.string.alphanumeric({ length: 24, casing: "lower" })}`;
}

// Variants seeded before the StockMovement table existed have no history.
// This adds one opening-stock row for each of them. Safe to re-run: it only
// touches variants with no movements at all.
async function backfillOpeningStock(adminId: string) {
    const variants = await prisma.productVariant.findMany({
        where: {
            deletedAt: null,
            stocks: { gt: 0 },
            stockMovements: { none: {} },
            product: { deletedAt: null },
        },
        select: { id: true, stocks: true, createdAt: true },
    });
    if (variants.length === 0) return;

    await prisma.stockMovement.createMany({
        data: variants.map((v) => ({
            variantId: v.id,
            type: StockMovementType.RESTOCK,
            delta: v.stocks,
            stockAfter: v.stocks,
            note: "Opening stock",
            createdById: adminId,
            createdAt: v.createdAt,
        })),
    });

    console.log(`Stock history: backfilled ${variants.length} variants`);
}

type OrderableProduct = {
    id: string; // variant id
    productId: string;
    variantLabel: string;
    sku: string;
    name: string;
    price: number;
    costPrice: number;
    stocks: number; // kept in sync with the database as orders are approved
    lastMovementAt: number; // ms; keeps each variant's history in order
};

// Sample orders so the admin order and sales screens have something to show.
// Orders have no natural key, so by default this only runs while the table
// is empty; pass --add-orders to append more to an existing table.
//
// Mirrors the real flows (PATCH /api/admin/orders/[number]/status and
// applySaleAction in features/admin/sales/server.ts):
// - Online orders start PENDING and are approved, rejected or cancelled.
//   Only approved or completed online orders reduce stock.
// - Walk-in sales are rung up at the counter, so they are completed the
//   moment they are created.
// - Void and return only apply to completed walk-in sales:
//   - Void: status becomes VOIDED (voidedAt, voidedById are set) and the
//     stock comes back as ADJUSTMENT movements ("Voided sale #N").
//   - Return: status stays COMPLETED but returnedAt is set, and the stock
//     comes back as RETURN movements ("Returned sale #N"). Revenue queries
//     skip returned orders (see countedOrderWhere).
async function seedOrders(adminId: string) {
    if (ORDER_COUNT <= 0) return;

    if (!ADD_ORDERS && (await prisma.order.count()) > 0) {
        console.log(
            "Orders: table not empty, skipped (use --add-orders to append)",
        );
        return;
    }

    // The fixed seed would regenerate the same customers and orders on every
    // run, so appended orders use a random seed instead.
    if (ADD_ORDERS) faker.seed();

    const rows = await prisma.productVariant.findMany({
        where: {
            deletedAt: null,
            isActive: true,
            stocks: { gt: 0 },
            product: { status: ProductStatus.ACTIVE, deletedAt: null },
        },
        select: {
            id: true,
            productId: true,
            label: true,
            sku: true,
            price: true,
            costPrice: true,
            stocks: true,
            createdAt: true,
            product: { select: { name: true } },
            stockMovements: {
                orderBy: { createdAt: "desc" },
                take: 1,
                select: { createdAt: true },
            },
        },
        take: 200,
    });
    if (rows.length === 0) {
        console.log("Orders: no active variants to order, skipped");
        return;
    }

    const pool: OrderableProduct[] = rows.map((v) => ({
        id: v.id,
        productId: v.productId,
        variantLabel: v.label,
        sku: v.sku,
        name: v.product.name,
        price: Number(v.price),
        costPrice: Number(v.costPrice),
        stocks: v.stocks,
        lastMovementAt: (
            v.stockMovements[0]?.createdAt ?? v.createdAt
        ).getTime(),
    }));

    let created = 0;
    let walkIns = 0;
    let voided = 0;
    let returned = 0;
    let sales = 0;
    let restored = 0; // stock-restoring movements (void and return)

    for (let i = 0; i < ORDER_COUNT; i++) {
        // only variants that still have stock, one line per variant
        const available = pool.filter((p) => p.stocks > 0);
        if (available.length === 0) break;

        const picks = faker.helpers.arrayElements(available, {
            min: 1,
            max: Math.min(4, available.length),
        });

        const lines = picks.map((p) => {
            const quantity = faker.number.int({
                min: 1,
                max: Math.min(3, p.stocks),
            });
            return {
                product: p,
                quantity,
                data: {
                    productId: p.productId,
                    variantId: p.id,
                    variantLabel: p.variantLabel,
                    productName: p.name,
                    productSku: p.sku,
                    unitPrice: p.price,
                    unitCost: p.costPrice,
                    quantity,
                    lineTotal: p.price * quantity,
                },
            };
        });

        // Guarantee one example of every supported status before adding
        // randomized examples. This keeps the default seed useful for testing
        // every admin order filter and detail state.
        const requiredStatuses = [
            OrderStatus.PENDING,
            OrderStatus.APPROVED,
            OrderStatus.COMPLETED,
            OrderStatus.REJECTED,
            OrderStatus.CANCELLED,
            OrderStatus.VOIDED,
        ] as const;

        const status =
            i < requiredStatuses.length
                ? requiredStatuses[i]!
                : faker.helpers.weightedArrayElement([
                      { weight: 3, value: OrderStatus.PENDING },
                      { weight: 2, value: OrderStatus.APPROVED },
                      { weight: 5, value: OrderStatus.COMPLETED },
                      { weight: 1, value: OrderStatus.REJECTED },
                      { weight: 2, value: OrderStatus.CANCELLED },
                      { weight: 1, value: OrderStatus.VOIDED },
                  ]);

        // Walk-in sales are completed immediately. A void is only valid for
        // a completed walk-in sale, while online orders follow admin review.
        const walkIn =
            status === OrderStatus.VOIDED ||
            (status === OrderStatus.COMPLETED &&
                faker.datatype.boolean({ probability: 0.5 }));
        const source = walkIn ? OrderSource.WALK_IN : OrderSource.ONLINE;

        const walkInOutcome = !walkIn
            ? null
            : status === OrderStatus.VOIDED
              ? "voided"
              : faker.datatype.boolean({ probability: 0.25 })
                ? "returned"
                : "completed";

        const isVoided = status === OrderStatus.VOIDED;
        const isReturned = walkInOutcome === "returned";
        // a voided or returned sale was a real sale first, so stock went out
        const isSale =
            status === OrderStatus.APPROVED ||
            status === OrderStatus.COMPLETED ||
            isVoided;
        const reviewed = isSale || status === OrderStatus.REJECTED;

        const now = new Date();
        const createdAt = faker.date.recent({ days: 60 });

        // Keep seeded audit reasons realistic and specific to the outcome.
        const rejectionReasons = [
            "Customer could not be reached to confirm the order.",
            "Requested item became unavailable before confirmation.",
            "Customer requested cancellation before approval.",
            "Order details could not be verified.",
        ];
        const voidReasons = [
            "Sale entered incorrectly and reversed by the admin.",
            "Customer cancelled after the sale was recorded.",
            "Duplicate walk-in sale was recorded.",
            "Incorrect item or quantity was charged.",
        ];

        // walk-in sales are reviewed and completed at the moment they are made
        const reviewedAt = !reviewed
            ? null
            : walkIn
              ? createdAt
              : faker.date.between({ from: createdAt, to: now });

        let completedAt: Date | null = null;
        if (reviewedAt) {
            if (walkIn) {
                completedAt = createdAt;
            } else if (status === OrderStatus.COMPLETED) {
                completedAt = faker.date.between({ from: reviewedAt, to: now });
            }
        }

        // a void or return always happens after the sale was completed
        const voidedAt =
            isVoided && completedAt
                ? faker.date.between({ from: completedAt, to: now })
                : null;
        const returnedAt =
            isReturned && completedAt
                ? faker.date.between({ from: completedAt, to: now })
                : null;
        const reversedAt = voidedAt ?? returnedAt;

        const cancelledAt =
            status === OrderStatus.CANCELLED
                ? faker.date.between({ from: createdAt, to: now })
                : null;

        await prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    source,
                    status,
                    total: lines.reduce((sum, l) => sum + l.data.lineTotal, 0),
                    // walk-in customers are often anonymous and have no
                    // contact or delivery note
                    customerName: walkIn
                        ? (faker.helpers.maybe(() => faker.person.fullName(), {
                              probability: 0.4,
                          }) ?? null)
                        : faker.person.fullName(),
                    customerContact: walkIn
                        ? null
                        : faker.helpers.arrayElement([
                              faker.phone.number(),
                              faker.internet.email(),
                              faker.internet.username(), // a chat display name
                          ]),
                    note: walkIn
                        ? null
                        : faker.helpers.maybe(() => faker.lorem.sentence(), {
                              probability: 0.6,
                          }),
                    createdAt,
                    ...(reviewedAt && {
                        reviewedById: adminId,
                        reviewedAt,
                    }),
                    ...(status === OrderStatus.REJECTED && {
                        rejectionReason:
                            faker.helpers.arrayElement(rejectionReasons),
                    }),
                    completedAt,
                    cancelledAt,
                    ...(voidedAt && {
                        voidedAt,
                        voidedById: adminId,
                        voidReason: faker.helpers.arrayElement(voidReasons),
                    }),
                    returnedAt,
                    items: { create: lines.map((l) => l.data) },
                },
                select: { id: true, number: true },
            });

            if (!isSale || !reviewedAt) return;

            for (const line of lines) {
                const updated = await tx.productVariant.update({
                    where: { id: line.product.id },
                    data: { stocks: { decrement: line.quantity } },
                    select: { stocks: true },
                });

                // never earlier than the product's previous movement
                const saleAt = Math.min(
                    Math.max(
                        reviewedAt.getTime(),
                        line.product.lastMovementAt + 1000,
                    ),
                    now.getTime(),
                );

                await tx.stockMovement.create({
                    data: {
                        variantId: line.product.id,
                        orderId: order.id,
                        type: StockMovementType.SALE,
                        delta: -line.quantity,
                        stockAfter: updated.stocks,
                        note: `Order #${order.number}`,
                        createdById: adminId,
                        createdAt: new Date(saleAt),
                    },
                });

                line.product.stocks = updated.stocks;
                line.product.lastMovementAt = saleAt;
                sales++;

                if (!reversedAt) continue;

                // Void or return: the stock goes back after the sale.
                const back = await tx.productVariant.update({
                    where: { id: line.product.id },
                    data: { stocks: { increment: line.quantity } },
                    select: { stocks: true },
                });

                const reversalAt = Math.min(
                    Math.max(reversedAt.getTime(), saleAt + 1000),
                    now.getTime(),
                );

                await tx.stockMovement.create({
                    data: {
                        variantId: line.product.id,
                        orderId: order.id,
                        // same types and notes as applySaleAction
                        type: isReturned
                            ? StockMovementType.RETURN
                            : StockMovementType.ADJUSTMENT,
                        delta: line.quantity,
                        stockAfter: back.stocks,
                        note: isReturned
                            ? `Returned sale #${order.number}`
                            : `Voided sale #${order.number}`,
                        createdById: adminId,
                        createdAt: new Date(reversalAt),
                    },
                });

                line.product.stocks = back.stocks;
                line.product.lastMovementAt = reversalAt;
                restored++;
            }
        });

        created++;
        if (walkIn) walkIns++;
        if (isVoided) voided++;
        if (isReturned) returned++;
    }

    console.log(
        `Orders: ${created} created (${walkIns} walk-in, ${voided} voided, ${returned} returned), ${sales} sale movements, ${restored} stock-restoring movements`,
    );
}

async function printSummary() {
    const [
        byStatus,
        ordersByStatus,
        ordersBySource,
        imageCount,
        featuredCount,
        movementCount,
        returnedCount,
        variantCount,
    ] = await Promise.all([
        prisma.product.groupBy({
            by: ["status"],
            where: { deletedAt: null },
            _count: { _all: true },
        }),
        prisma.order.groupBy({
            by: ["status"],
            _count: { _all: true },
        }),
        prisma.order.groupBy({
            by: ["source"],
            _count: { _all: true },
        }),
        prisma.productImage.count(),
        prisma.product.count({
            where: { featured: true, deletedAt: null },
        }),
        prisma.stockMovement.count(),
        prisma.order.count({ where: { returnedAt: { not: null } } }),
        prisma.productVariant.count({ where: { deletedAt: null } }),
    ]);

    const format = (rows: { _count: { _all: number } }[], key: string) =>
        rows
            .map(
                (r) =>
                    `${(r as unknown as Record<string, string>)[key]}=${r._count._all}`,
            )
            .join(", ") || "none";

    console.log("Products by status:", format(byStatus, "status"));
    console.log("Orders by status:", format(ordersByStatus, "status"));
    console.log("Orders by source:", format(ordersBySource, "source"));
    console.log(`Returned sales: ${returnedCount}`);
    console.log(
        `Images: ${imageCount}, variants: ${variantCount}, featured products: ${featuredCount}, stock movements: ${movementCount}`,
    );
}

async function main() {
    console.log(`=== ${SHOP_NAME} database seed ===`);

    await seedAccessControl();
    const admin = await seedAdmin();
    const categoryIds = await seedCategories();
    await seedProducts(admin.id, categoryIds);
    await backfillOpeningStock(admin.id);
    await seedOrders(admin.id);
    await printSummary();

    console.log("Seeding completed.");
}

main()
    .catch((error) => {
        console.error("Database seed failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
