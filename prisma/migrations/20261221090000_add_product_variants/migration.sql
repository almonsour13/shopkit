-- Product variants: every product gets one default variant that inherits its
-- SKU, price, cost, stock and low-stock threshold. Existing orders and stock
-- movements are re-pointed at that variant before the product columns go away.

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" VARCHAR(64) NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "options" JSONB,
    "combinationKey" VARCHAR(500),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "price" DECIMAL(12,2) NOT NULL,
    "costPrice" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "stocks" INTEGER NOT NULL DEFAULT 0,
    "lowStockAt" INTEGER NOT NULL DEFAULT 5,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProductVariant_stocks_check" CHECK ("stocks" >= 0)
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");
CREATE INDEX "ProductVariant_productId_position_idx" ON "ProductVariant"("productId", "position");
CREATE INDEX "ProductVariant_productId_deletedAt_idx" ON "ProductVariant"("productId", "deletedAt");
CREATE UNIQUE INDEX "ProductVariant_productId_combinationKey_key" ON "ProductVariant"("productId", "combinationKey");

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "minPrice" DECIMAL(12,2);

-- AlterTable
ALTER TABLE "ProductImage" ADD COLUMN "variantId" TEXT;

-- AlterTable
ALTER TABLE "OrderItem"
ADD COLUMN "variantId" TEXT,
ADD COLUMN "variantLabel" VARCHAR(100);

-- Backfill: one default variant per product (including soft-deleted products,
-- so history keeps its stock trail).
INSERT INTO "ProductVariant" (
    "id",
    "productId",
    "sku",
    "label",
    "options",
    "combinationKey",
    "isActive",
    "price",
    "costPrice",
    "stocks",
    "lowStockAt",
    "position",
    "createdAt",
    "updatedAt",
    "deletedAt"
)
SELECT
    md5(random()::text || clock_timestamp()::text || p."id"),
    p."id",
    p."sku",
    'Default',
    NULL,
    NULL,
    p."deletedAt" IS NULL,
    p."price",
    p."costPrice",
    p."stocks",
    p."lowStockAt",
    0,
    p."createdAt",
    p."updatedAt",
    p."deletedAt"
FROM "Product" p;

UPDATE "Product" p
SET "minPrice" = v."minPrice"
FROM (
    SELECT "productId", MIN("price") AS "minPrice"
    FROM "ProductVariant"
    WHERE "deletedAt" IS NULL AND "isActive" = true
    GROUP BY "productId"
) v
WHERE v."productId" = p."id";

UPDATE "OrderItem" oi
SET
    "variantId" = v."id",
    "variantLabel" = v."label"
FROM "ProductVariant" v
WHERE v."productId" = oi."productId";

-- StockMovement moves from Product to ProductVariant.
ALTER TABLE "StockMovement" ADD COLUMN "variantId" TEXT;

UPDATE "StockMovement" sm
SET "variantId" = v."id"
FROM "ProductVariant" v
WHERE v."productId" = sm."productId";

ALTER TABLE "StockMovement" ALTER COLUMN "variantId" SET NOT NULL;

-- DropForeignKey
ALTER TABLE "StockMovement" DROP CONSTRAINT "StockMovement_productId_fkey";

-- DropIndex
DROP INDEX "StockMovement_productId_createdAt_idx";

-- AlterTable
ALTER TABLE "StockMovement" DROP COLUMN "productId";

-- DropIndex
DROP INDEX "OrderItem_orderId_productId_key";

-- CreateIndex
CREATE INDEX "StockMovement_variantId_createdAt_idx" ON "StockMovement"("variantId", "createdAt" DESC);
CREATE INDEX "OrderItem_variantId_idx" ON "OrderItem"("variantId");
CREATE UNIQUE INDEX "OrderItem_orderId_variantId_key" ON "OrderItem"("orderId", "variantId");

-- Drop product-level SKU/price/stock columns (now on ProductVariant).
DROP INDEX "Product_sku_key";

ALTER TABLE "Product"
DROP COLUMN "sku",
DROP COLUMN "price",
DROP COLUMN "costPrice",
DROP COLUMN "stocks",
DROP COLUMN "lowStockAt";

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
