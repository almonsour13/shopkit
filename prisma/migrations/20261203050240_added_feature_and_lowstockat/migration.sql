-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "lowStockAt" INTEGER NOT NULL DEFAULT 5;

-- CreateIndex
CREATE INDEX "Product_featured_idx" ON "Product"("featured");
