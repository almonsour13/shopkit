
import "dotenv/config";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ProductStatus,
} from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Consistent generated data between seed runs.
faker.seed(20261203);

const ADMIN_NAME = process.env.ADMIN_NAME ?? "Administrator";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const PRODUCTS_PER_CATEGORY = 5;

const categories = [
  {
    name: "Fishing Rods",
    slug: "fishing-rods",
    prefix: "ROD",
  },
  {
    name: "Fishing Reels",
    slug: "fishing-reels",
    prefix: "REL",
  },
  {
    name: "Fishing Lines",
    slug: "fishing-lines",
    prefix: "LIN",
  },
  {
    name: "Lures & Hooks",
    slug: "lures-hooks",
    prefix: "LUR",
  },
  {
    name: "Fishing Accessories",
    slug: "fishing-accessories",
    prefix: "ACC",
  },
  {
    name: "Fishing Machines",
    slug: "fishing-machines",
    prefix: "MAC",
  },
];

const productTypes: Record<string, string[]> = {
  "fishing-rods": [
    "Spinning Rod",
    "Casting Rod",
    "Telescopic Rod",
    "Carbon Fiber Rod",
    "Surf Fishing Rod",
    "Jigging Rod",
    "Fly Fishing Rod",
  ],

  "fishing-reels": [
    "Spinning Reel",
    "Baitcasting Reel",
    "Fishing Reel",
    "Fly Fishing Reel",
    "Conventional Reel",
    "Trolling Reel",
  ],

  "fishing-lines": [
    "Monofilament Line",
    "Braided Fishing Line",
    "Fluorocarbon Line",
    "Nylon Fishing Line",
    "Multifilament Fishing Line",
  ],

  "lures-hooks": [
    "Fishing Lure Set",
    "Crankbait",
    "Soft Plastic Lure",
    "Fishing Hook Set",
    "Spinnerbait",
    "Popper Lure",
    "Metal Jig",
  ],

  "fishing-accessories": [
    "Fishing Tackle Box",
    "Fishing Pliers",
    "Fishing Net",
    "Rod Holder",
    "Fishing Bag",
    "Fishing Scissors",
    "Fishing Float",
    "Fishing Landing Net",
  ],

  "fishing-machines": [
    "Electric Fishing Reel",
    "Fish Finder",
    "Trolling Motor",
    "Bait Boat",
    "Fishing Line Winder",
    "Fishing Reel Machine",
    "Underwater Fishing Camera",
    "Fishing Bait Machine",
  ],
};

async function seedAdmin() {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be defined in .env",
    );
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: {
      username: ADMIN_USERNAME,
    },
    update: {
      name: ADMIN_NAME,
    },
    create: {
      name: ADMIN_NAME,
      username: ADMIN_USERNAME,
      password: hashedPassword,
    },
  });

  console.log(`Admin ready: ${admin.username}`);

  return admin;
}

async function seedCategories() {
  const categoryMap = new Map<
    string,
    {
      id: string;
      prefix: string;
    }
  >();

  for (const category of categories) {
    const { prefix, ...categoryData } = category;

    const result = await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
      },
      create: categoryData,
    });

    categoryMap.set(category.slug, {
      id: result.id,
      prefix,
    });
  }

  console.log(`Categories ready: ${categoryMap.size}`);

  return categoryMap;
}

async function seedProducts(
  adminId: string,
  categoryMap: Map<string, { id: string; prefix: string }>,
) {
  let productCount = 0;

  for (const category of categories) {
    const categoryData = categoryMap.get(category.slug);

    if (!categoryData) {
      throw new Error(`Category not found: ${category.slug}`);
    }

    const types = productTypes[category.slug];

    if (!types?.length) {
      throw new Error(`No product types configured for ${category.slug}`);
    }

    for (let i = 0; i < PRODUCTS_PER_CATEGORY; i++) {
      const sku = `${categoryData.prefix}-${String(i + 1).padStart(4, "0")}`;

      const type = faker.helpers.arrayElement(types);
      const name = `${faker.commerce.productAdjective()} ${type}`;

      const slug = faker.helpers
        .slugify(`${name}-${sku}`)
        .toLowerCase();

      const costPrice = faker.number.int({
        min: 100,
        max: 5000,
      });

      const price = Math.round(
        costPrice *
          faker.number.float({
            min: 1.2,
            max: 1.8,
            fractionDigits: 2,
          }),
      );

      const product = {
        sku,
        slug,
        name,
        description: faker.lorem.sentences({
          min: 1,
          max: 3,
        }),
        price,
        costPrice,
        stocks: faker.number.int({
          min: 0,
          max: 100,
        }),
        categoryId: categoryData.id,
        createdById: adminId,
        status: faker.helpers.arrayElement([
          ProductStatus.ACTIVE,
          ProductStatus.ACTIVE,
          ProductStatus.ACTIVE,
          ProductStatus.DRAFT,
        ]),
      };

      await prisma.product.upsert({
        where: {
          sku,
        },
        update: product,
        create: product,
      });

      productCount++;
    }

    console.log(
      `${category.name}: ${PRODUCTS_PER_CATEGORY} products generated`,
    );
  }

  console.log(`Total products generated: ${productCount}`);
}

async function main() {
  console.log("=================================");
  console.log("   ETHAN FISHING DATABASE SEED");
  console.log("=================================");

  const admin = await seedAdmin();

  const categoryMap = await seedCategories();

  await seedProducts(admin.id, categoryMap);

  console.log("=================================");
  console.log("Database seeding completed!");
  console.log("=================================");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
