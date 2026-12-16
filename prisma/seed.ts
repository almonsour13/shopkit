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

/* ------------------------------ config ------------------------------ */

const {
    DATABASE_URL,
    ADMIN_NAME = "Administrator",
    ADMIN_USERNAME,
    ADMIN_PASSWORD,
    ADMIN_RESET_PASSWORD,
    SEED_PRODUCTS_PER_CATEGORY,
    SEED_ORDERS,
    ALLOW_SEED_IN_PRODUCTION,
    NEXT_PUBLIC_SHOP_NAME,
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

const SHOP_NAME = NEXT_PUBLIC_SHOP_NAME?.trim() || "Shop";
const PRODUCTS_PER_CATEGORY = Number(SEED_PRODUCTS_PER_CATEGORY) || 8;
// SEED_ORDERS=0 turns order seeding off; default is 40 sample orders
const ORDER_COUNT = SEED_ORDERS === undefined ? 40 : Number(SEED_ORDERS) || 0;
const RESET = process.argv.includes("--reset"); // delete previously seeded products first
const ADD_ORDERS = process.argv.includes("--add-orders"); // append orders even if some exist
const RESET_ADMIN_PASSWORD = ADMIN_RESET_PASSWORD === "true";

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});

// same output on every run
faker.seed(20261203);

/* ------------------------------- data ------------------------------- */

type CategorySeed = {
    name: string;
    slug: string;
    prefix: string;
    types: string[];
    /** cost price range in PHP */
    cost: [number, number];
    blurb: string;
    highlights: string[];
};

const BRANDS = [
    "Tidal",
    "Marlin",
    "Reef Runner",
    "Anchor",
    "Bluewater",
    "Kingfisher",
    "Harbor",
    "Stormline",
];

const categories: CategorySeed[] = [
    {
        name: "Fishing Rods",
        slug: "fishing-rods",
        prefix: "ROD",
        types: [
            "Spinning Rod",
            "Casting Rod",
            "Telescopic Rod",
            "Carbon Fiber Rod",
            "Surf Rod",
            "Jigging Rod",
            "Fly Rod",
        ],
        cost: [800, 6000],
        blurb: "Light, sensitive and built for long days on the water.",
        highlights: [
            "High-modulus carbon blank",
            "Fuji-style guides for smooth casting",
            "Comfortable EVA grip",
            "Medium-fast action",
            "Corrosion-resistant reel seat",
            "Includes protective rod sleeve",
        ],
    },
    {
        name: "Fishing Reels",
        slug: "fishing-reels",
        prefix: "REL",
        types: [
            "Spinning Reel",
            "Baitcasting Reel",
            "Fly Reel",
            "Conventional Reel",
            "Trolling Reel",
        ],
        cost: [1000, 8000],
        blurb: "Smooth drag and a durable body for freshwater and saltwater.",
        highlights: [
            "Sealed carbon drag system",
            "Stainless steel ball bearings",
            "Lightweight aluminum spool",
            "Anti-reverse clutch",
            "Interchangeable left/right handle",
            "Salt-resistant construction",
        ],
    },
    {
        name: "Fishing Lines",
        slug: "fishing-lines",
        prefix: "LIN",
        types: [
            "Monofilament Line",
            "Braided Line",
            "Fluorocarbon Line",
            "Nylon Line",
            "Multifilament Line",
        ],
        cost: [150, 1200],
        blurb: "Strong, abrasion-resistant line with excellent knot strength.",
        highlights: [
            "Low stretch for better hook sets",
            "Smooth, quiet casting",
            "UV-resistant coating",
            "Consistent diameter",
            "High knot strength",
            "Spool lasts multiple trips",
        ],
    },
    {
        name: "Lures & Hooks",
        slug: "lures-hooks",
        prefix: "LUR",
        types: [
            "Lure Set",
            "Crankbait",
            "Soft Plastic Lure",
            "Hook Set",
            "Spinnerbait",
            "Popper",
            "Metal Jig",
        ],
        cost: [50, 800],
        blurb: "Lifelike action that triggers strikes when fish are picky.",
        highlights: [
            "Razor-sharp, chemically etched hooks",
            "Realistic 3D finish",
            "Balanced for natural swimming action",
            "Reflective flash scales",
            "Tough split rings",
            "Comes in a reusable case",
        ],
    },
    {
        name: "Fishing Accessories",
        slug: "fishing-accessories",
        prefix: "ACC",
        types: [
            "Tackle Box",
            "Pliers",
            "Landing Net",
            "Rod Holder",
            "Fishing Bag",
            "Scissors",
            "Float Set",
        ],
        cost: [100, 2500],
        blurb: "Small tools that make every trip easier and more organized.",
        highlights: [
            "Rust-resistant materials",
            "Compact and easy to carry",
            "Non-slip grip",
            "Water-resistant finish",
            "Built for daily use",
            "Easy to clean",
        ],
    },
    {
        name: "Fishing Machines",
        slug: "fishing-machines",
        prefix: "MAC",
        types: [
            "Electric Reel",
            "Fish Finder",
            "Trolling Motor",
            "Bait Boat",
            "Line Winder",
            "Underwater Camera",
        ],
        cost: [2500, 25000],
        blurb: "Powered gear that finds fish faster and saves effort.",
        highlights: [
            "Rechargeable battery",
            "Water-resistant housing",
            "Easy one-button controls",
            "Built-in overload protection",
            "Clear digital display",
            "1-year seller warranty",
        ],
    },
    {
        name: "Rod & Reel Combos",
        slug: "rod-reel-combos",
        prefix: "CMB",
        types: [
            "Spinning Combo",
            "Baitcasting Combo",
            "Telescopic Combo",
            "Surf Combo",
            "Kids Starter Combo",
        ],
        cost: [1200, 7000],
        blurb: "A matched rod and reel, ready to fish straight out of the box.",
        highlights: [
            "Rod and reel balanced as a set",
            "Pre-spooled with line",
            "Great for beginners",
            "Lightweight graphite blank",
            "Smooth, adjustable drag",
            "Includes carry bag",
        ],
    },
    {
        name: "Bait & Attractants",
        slug: "bait-attractants",
        prefix: "BAI",
        types: [
            "Fish Attractant Spray",
            "Scented Soft Bait",
            "Dough Bait",
            "Bait Scent Gel",
            "Artificial Worm Pack",
            "Chum Powder",
        ],
        cost: [40, 500],
        blurb: "Scents and baits that keep fish interested and biting.",
        highlights: [
            "Strong scent trail in the water",
            "Long-lasting formula",
            "Works in fresh and salt water",
            "Resealable pack",
            "Easy to apply on hooks and lures",
            "Safe for most fishing setups",
        ],
    },
    {
        name: "Nets & Traps",
        slug: "nets-traps",
        prefix: "NET",
        types: [
            "Cast Net",
            "Gill Net",
            "Fish Trap",
            "Minnow Trap",
            "Crab Trap",
            "Folding Dip Net",
        ],
        cost: [200, 4000],
        blurb: "Durable nets and traps for bait, crabs and everyday catches.",
        highlights: [
            "Tangle-resistant mesh",
            "Weighted lead line for fast sinking",
            "Rust-proof frame",
            "Folds flat for storage",
            "Strong hand rope",
            "Easy to rinse and dry",
        ],
    },
    {
        name: "Fishing Apparel",
        slug: "fishing-apparel",
        prefix: "APP",
        types: [
            "UV Fishing Shirt",
            "Fishing Gloves",
            "Face Mask Buff",
            "Wide-Brim Hat",
            "Rain Jacket",
            "Rubber Boots",
        ],
        cost: [150, 2000],
        blurb: "Sun, wind and splash protection for long hours outdoors.",
        highlights: [
            "UPF 50+ sun protection",
            "Quick-dry breathable fabric",
            "Non-slip grip",
            "Lightweight and comfortable",
            "Reinforced stitching",
            "Machine washable",
        ],
    },
    {
        name: "Boat & Kayak Gear",
        slug: "boat-kayak-gear",
        prefix: "BOT",
        types: [
            "Life Vest",
            "Paddle",
            "Anchor Set",
            "Dry Bag",
            "Kayak Seat",
            "Boat Light",
        ],
        cost: [300, 6000],
        blurb: "Safe, practical gear for fishing from a boat or kayak.",
        highlights: [
            "Corrosion-resistant hardware",
            "High-visibility color",
            "Waterproof construction",
            "Adjustable and easy to fit",
            "Floats if dropped",
            "Built for salt water",
        ],
    },
    {
        name: "Coolers & Storage",
        slug: "coolers-storage",
        prefix: "COO",
        types: [
            "Ice Cooler Box",
            "Fish Bag",
            "Bait Bucket",
            "Live Bait Aerator",
            "Waterproof Case",
            "Fish Stringer",
        ],
        cost: [150, 3500],
        blurb: "Keep your catch fresh and your gear dry.",
        highlights: [
            "Thick insulated walls",
            "Leak-proof lid",
            "Easy-carry handle",
            "Easy to wash out",
            "UV-resistant plastic",
            "Stackable design",
        ],
    },
];

const REJECTION_REASONS = [
    "Item not available in the requested quantity",
    "Could not reach the customer to confirm",
    "Payment was not confirmed",
    "Delivery area not covered",
];

const ORDER_NOTES = [
    "Pickup in store",
    "Pickup tomorrow afternoon",
    "Deliver to Aroma 1, Poblacion, Lupon",
    "Deliver to Purok 3, Poblacion, Lupon",
    "Please message before delivery",
];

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

type ProductSeed = {
    data: Prisma.ProductCreateManyInput;
    images: ImageSeed[];
    movements: MovementSeed[]; // filled in by buildMovements()
};

function buildProduct(
    category: CategorySeed,
    categoryId: string,
    adminId: string,
    index: number,
): ProductSeed {
    const sku = `${category.prefix}-${String(index + 1).padStart(4, "0")}`;

    // cycle through types so a category shows variety
    const type = category.types[index % category.types.length];
    const brand = faker.helpers.arrayElement(BRANDS);
    const model = `${faker.string.alpha({ length: 2, casing: "upper" })}${faker.number.int({ min: 100, max: 900 })}`;
    const name = `${brand} ${type} ${model}`;
    const slug = slugify(`${name}-${sku}`);

    const costPrice = roundTo5(
        faker.number.int({ min: category.cost[0], max: category.cost[1] }),
    );
    const price = Math.max(
        costPrice + 5,
        roundTo5(costPrice * faker.number.float({ min: 1.2, max: 1.6 })),
    );

    const highlights = faker.helpers.arrayElements(category.highlights, 3);
    const description = [
        `${brand} ${type}. ${category.blurb}`,
        "",
        ...highlights.map((h) => `• ${h}`),
    ].join("\n");

    const status = randomStatus();
    const lowStockAt = faker.helpers.arrayElement([3, 5, 5, 10]);
    const stocks = randomStock(lowStockAt);

    // only products customers can actually buy get featured
    const featured =
        status === ProductStatus.ACTIVE &&
        stocks > 0 &&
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
        data: {
            sku,
            slug,
            name,
            description,
            price,
            costPrice,
            stocks,
            lowStockAt,
            featured,
            status,
            categoryId,
            createdById: adminId,
        },
        images,
        movements: [],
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
            note: "Supplier delivery",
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

    const admin = await prisma.user.upsert({
        where: { username },
        // an existing admin keeps their password unless ADMIN_RESET_PASSWORD=true
        update: {
            name: ADMIN_NAME,
            isAdmin: true,
            ...(RESET_ADMIN_PASSWORD ? { password } : {}),
        },
        create: {
            name: ADMIN_NAME,
            username,
            password,
            isAdmin: true,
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
            OR: categories.map((c) => ({
                sku: { startsWith: `${c.prefix}-` },
            })),
        };

        // Stock movements use onDelete: Restrict, so they must go first.
        // Images are removed with their product (Cascade); order items keep
        // their snapshot (productId is set to null).
        const movements = await prisma.stockMovement.deleteMany({
            where: { product: seeded },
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

    // Done after all product data is generated, so product names, prices and
    // stock keep the same values as before for a given faker seed.
    for (const seed of seeds) {
        seed.movements = buildMovements(seed.data.stocks ?? 0);
        // the product can't be older than its first movement
        seed.data.createdAt = seed.movements[0].createdAt;
    }

    // One transaction: a product never ends up without its images or history.
    const { created, existing } = await prisma.$transaction(
        async (tx) => {
            // existing SKUs are skipped (and so are their images and movements),
            // so edits made in the admin panel are never overwritten or duplicated
            const found = await tx.product.findMany({
                where: { sku: { in: seeds.map((s) => s.data.sku) } },
                select: { sku: true },
            });
            const existingSkus = new Set(found.map((p) => p.sku));
            const fresh = seeds.filter((s) => !existingSkus.has(s.data.sku));

            if (fresh.length === 0) {
                return { created: 0, existing: existingSkus.size };
            }

            await tx.product.createMany({
                data: fresh.map((s) => s.data),
                skipDuplicates: true,
            });

            const rows = await tx.product.findMany({
                where: { sku: { in: fresh.map((s) => s.data.sku) } },
                select: { id: true, sku: true },
            });
            const idBySku = new Map(rows.map((r) => [r.sku, r.id]));

            await tx.productImage.createMany({
                data: fresh.flatMap((s) => {
                    const productId = idBySku.get(s.data.sku);
                    if (!productId) {
                        throw new Error(`Product not created: ${s.data.sku}`);
                    }
                    return s.images.map((image) => ({ productId, ...image }));
                }),
            });

            await tx.stockMovement.createMany({
                data: fresh.flatMap((s) => {
                    const productId = idBySku.get(s.data.sku);
                    if (!productId) {
                        throw new Error(`Product not created: ${s.data.sku}`);
                    }
                    return s.movements.map((m) => ({
                        productId,
                        createdById: adminId,
                        ...m,
                    }));
                }),
            });

            return { created: fresh.length, existing: existingSkus.size };
        },
        { timeout: 60_000 },
    );

    console.log(`Products: ${created} created, ${existing} already existed`);
}

// Products seeded before the StockMovement table existed have no history.
// This adds one opening-stock row for each of them. Safe to re-run: it only
// touches products with no movements at all.
async function backfillOpeningStock(adminId: string) {
    const products = await prisma.product.findMany({
        where: {
            deletedAt: null,
            stocks: { gt: 0 },
            stockMovements: { none: {} },
        },
        select: { id: true, stocks: true, createdAt: true },
    });
    if (products.length === 0) return;

    await prisma.stockMovement.createMany({
        data: products.map((p) => ({
            productId: p.id,
            type: StockMovementType.RESTOCK,
            delta: p.stocks,
            stockAfter: p.stocks,
            note: "Opening stock",
            createdById: adminId,
            createdAt: p.createdAt,
        })),
    });

    console.log(`Stock history: backfilled ${products.length} products`);
}

type OrderableProduct = {
    id: string;
    sku: string;
    name: string;
    price: number;
    costPrice: number;
    stocks: number; // kept in sync with the database as orders are approved
    lastMovementAt: number; // ms; keeps each product's history in order
};

// Sample orders so the admin order and sales screens have something to show.
// Orders have no natural key, so by default this only runs while the table
// is empty; pass --add-orders to append more to an existing table.
//
// Mirrors the real flows:
// - Online orders start PENDING and are approved, rejected or cancelled.
// - Walk-in sales are rung up at the counter, so they are completed the
//   moment they are created.
// - Approved, completed and voided orders reduce stock with SALE movements.
//   A voided order then puts the stock back with RETURN movements.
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

    const rows = await prisma.product.findMany({
        where: {
            status: ProductStatus.ACTIVE,
            deletedAt: null,
            stocks: { gt: 0 },
        },
        select: {
            id: true,
            sku: true,
            name: true,
            price: true,
            costPrice: true,
            stocks: true,
            createdAt: true,
            stockMovements: {
                orderBy: { createdAt: "desc" },
                take: 1,
                select: { createdAt: true },
            },
        },
        take: 200,
    });
    if (rows.length === 0) {
        console.log("Orders: no active products to order, skipped");
        return;
    }

    const pool: OrderableProduct[] = rows.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        price: Number(p.price),
        costPrice: Number(p.costPrice),
        stocks: p.stocks,
        lastMovementAt: (
            p.stockMovements[0]?.createdAt ?? p.createdAt
        ).getTime(),
    }));

    let created = 0;
    let walkIns = 0;
    let voided = 0;
    let sales = 0;
    let returns = 0;

    for (let i = 0; i < ORDER_COUNT; i++) {
        // only products that still have stock, one line per product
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
                    productId: p.id,
                    productName: p.name,
                    productSku: p.sku,
                    unitPrice: p.price,
                    unitCost: p.costPrice,
                    quantity,
                    lineTotal: p.price * quantity,
                },
            };
        });

        const source = faker.helpers.weightedArrayElement([
            { weight: 6, value: OrderSource.ONLINE },
            { weight: 4, value: OrderSource.WALK_IN },
        ]);
        const walkIn = source === OrderSource.WALK_IN;

        // A walk-in sale is paid and handed over at the counter, so it is
        // completed straight away and never waits for approval.
        const status = walkIn
            ? faker.helpers.weightedArrayElement([
                  { weight: 9, value: OrderStatus.COMPLETED },
                  { weight: 1, value: OrderStatus.VOIDED },
              ])
            : faker.helpers.weightedArrayElement([
                  { weight: 3, value: OrderStatus.PENDING },
                  { weight: 2, value: OrderStatus.APPROVED },
                  { weight: 5, value: OrderStatus.COMPLETED },
                  { weight: 1, value: OrderStatus.REJECTED },
                  { weight: 2, value: OrderStatus.CANCELLED },
                  { weight: 1, value: OrderStatus.VOIDED },
              ]);

        const isVoided = status === OrderStatus.VOIDED;
        // a voided order was a real sale first, so stock went out
        const isSale =
            status === OrderStatus.APPROVED ||
            status === OrderStatus.COMPLETED ||
            isVoided;
        const reviewed = isSale || status === OrderStatus.REJECTED;

        const now = new Date();
        const createdAt = faker.date.recent({ days: 60 });

        // walk-in sales are reviewed and completed at the moment they are made
        const reviewedAt = !reviewed
            ? null
            : walkIn
              ? createdAt
              : faker.date.between({ from: createdAt, to: now });

        let completedAt: Date | null = null;
        if (reviewedAt) {
            if (walkIn && (status === OrderStatus.COMPLETED || isVoided)) {
                completedAt = createdAt;
            } else if (status === OrderStatus.COMPLETED) {
                completedAt = faker.date.between({ from: reviewedAt, to: now });
            } else if (
                isVoided &&
                faker.datatype.boolean({ probability: 0.7 })
            ) {
                // some online sales are voided after handover, some before
                completedAt = faker.date.between({ from: reviewedAt, to: now });
            }
        }

        const voidedAt =
            isVoided && reviewedAt
                ? faker.date.between({
                      from: completedAt ?? reviewedAt,
                      to: now,
                  })
                : null;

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
                              `+639${faker.string.numeric(9)}`,
                              faker.person.fullName(), // a Messenger display name
                          ]),
                    note: walkIn
                        ? null
                        : faker.helpers.maybe(
                              () => faker.helpers.arrayElement(ORDER_NOTES),
                              { probability: 0.6 },
                          ),
                    createdAt,
                    ...(reviewedAt && {
                        reviewedById: adminId,
                        reviewedAt,
                    }),
                    ...(status === OrderStatus.REJECTED && {
                        rejectionReason:
                            faker.helpers.arrayElement(REJECTION_REASONS),
                    }),
                    completedAt,
                    cancelledAt,
                    items: { create: lines.map((l) => l.data) },
                },
                select: { id: true, number: true },
            });

            if (!isSale || !reviewedAt) return;

            for (const line of lines) {
                const updated = await tx.product.update({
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
                        productId: line.product.id,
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

                if (!voidedAt) continue;

                // Void: the stock goes back, as a RETURN movement after the sale.
                const restored = await tx.product.update({
                    where: { id: line.product.id },
                    data: { stocks: { increment: line.quantity } },
                    select: { stocks: true },
                });

                const returnAt = Math.min(
                    Math.max(voidedAt.getTime(), saleAt + 1000),
                    now.getTime(),
                );

                await tx.stockMovement.create({
                    data: {
                        productId: line.product.id,
                        orderId: order.id,
                        type: StockMovementType.RETURN,
                        delta: line.quantity,
                        stockAfter: restored.stocks,
                        note: `Void order #${order.number}`,
                        createdById: adminId,
                        createdAt: new Date(returnAt),
                    },
                });

                line.product.stocks = restored.stocks;
                line.product.lastMovementAt = returnAt;
                returns++;
            }
        });

        created++;
        if (walkIn) walkIns++;
        if (isVoided) voided++;
    }

    console.log(
        `Orders: ${created} created (${walkIns} walk-in, ${voided} voided), ${sales} sale movements, ${returns} return movements`,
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
    console.log(
        `Images: ${imageCount}, featured products: ${featuredCount}, stock movements: ${movementCount}`,
    );
}

async function main() {
    console.log(`=== ${SHOP_NAME} database seed ===`);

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
