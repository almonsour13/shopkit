import { faker } from "@faker-js/faker";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import {
  Prisma,
  PrismaClient,
  ProductStatus,
} from "../src/generated/prisma/client";

/* ------------------------------ config ------------------------------ */

const {
    DATABASE_URL,
    ADMIN_NAME = "Administrator",
    ADMIN_USERNAME,
    ADMIN_PASSWORD,
    ADMIN_RESET_PASSWORD,
    SEED_PRODUCTS_PER_CATEGORY,
    ALLOW_SEED_IN_PRODUCTION,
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

const PRODUCTS_PER_CATEGORY = Number(SEED_PRODUCTS_PER_CATEGORY) || 8;
const RESET = process.argv.includes("--reset"); // delete previously seeded products first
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
];

/* ------------------------------ helpers ----------------------------- */

const slugify = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

const roundTo5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

// mix of sold out, low and healthy stock so every UI state can be tested
function randomStock() {
    const bucket = faker.helpers.weightedArrayElement([
        { weight: 1, value: "out" as const },
        { weight: 2, value: "low" as const },
        { weight: 7, value: "normal" as const },
    ]);

    if (bucket === "out") return 0;
    if (bucket === "low") return faker.number.int({ min: 1, max: 5 });
    return faker.number.int({ min: 10, max: 100 });
}

function randomStatus() {
    return faker.helpers.weightedArrayElement([
        { weight: 8, value: ProductStatus.ACTIVE },
        { weight: 1, value: ProductStatus.DRAFT },
        { weight: 1, value: ProductStatus.ARCHIVED },
    ]);
}

function buildProduct(
    category: CategorySeed,
    categoryId: string,
    adminId: string,
    index: number,
): Prisma.ProductCreateManyInput {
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

    // placeholder photos (remove or replace with real product images)
    const images = Array.from(
        { length: faker.number.int({ min: 1, max: 3 }) },
        (_, n) => `https://picsum.photos/seed/${slug}-${n + 1}/800/800`,
    );

    return {
        sku,
        slug,
        name,
        description,
        price,
        costPrice,
        stocks: randomStock(),
        status: randomStatus(),
        images,
        categoryId,
        createdById: adminId,
    };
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

    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await prisma.user.upsert({
        where: { username: ADMIN_USERNAME },
        // an existing admin keeps their password unless ADMIN_RESET_PASSWORD=true
        update: {
            name: ADMIN_NAME,
            isAdmin: true,
            ...(RESET_ADMIN_PASSWORD ? { password } : {}),
        },
        create: {
            name: ADMIN_NAME,
            username: ADMIN_USERNAME,
            password,
            isAdmin: true,
        },
    });

    console.log(`Admin ready: ${admin.username}`);
    return admin;
}

async function seedCategories() {
    const ids = new Map<string, string>();

    for (const { name, slug } of categories) {
        const category = await prisma.category.upsert({
            where: { slug },
            update: { name },
            create: { name, slug },
        });
        ids.set(slug, category.id);
    }

    console.log(`Categories ready: ${ids.size}`);
    return ids;
}

async function seedProducts(adminId: string, categoryIds: Map<string, string>) {
    if (RESET) {
        const { count } = await prisma.product.deleteMany({
            where: {
                OR: categories.map((c) => ({
                    sku: { startsWith: `${c.prefix}-` },
                })),
            },
        });
        console.log(`Reset: removed ${count} previously seeded products`);
    }

    const data = categories.flatMap((category) => {
        const categoryId = categoryIds.get(category.slug);
        if (!categoryId)
            throw new Error(`Category not found: ${category.slug}`);

        return Array.from({ length: PRODUCTS_PER_CATEGORY }, (_, i) =>
            buildProduct(category, categoryId, adminId, i),
        );
    });

    // existing SKUs/slugs are skipped, so edits made in the admin panel are never overwritten
    const { count } = await prisma.product.createMany({
        data,
        skipDuplicates: true,
    });

    console.log(
        `Products: ${count} created, ${data.length - count} already existed`,
    );
}

async function printSummary() {
    const rows = await prisma.product.groupBy({
        by: ["status"],
        where: { deletedAt: null },
        _count: { _all: true },
    });

    console.log(
        "Products by status:",
        rows.map((r) => `${r.status}=${r._count._all}`).join(", ") || "none",
    );
}

async function main() {
    console.log("=== Ethan Fishing database seed ===");

    const admin = await seedAdmin();
    const categoryIds = await seedCategories();
    await seedProducts(admin.id, categoryIds);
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
