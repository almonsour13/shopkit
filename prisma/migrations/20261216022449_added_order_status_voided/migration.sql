-- AlterEnum
ALTER TYPE "OrderStatus" ADD VALUE 'VOIDED';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "voidReason" VARCHAR(300),
ADD COLUMN     "voidedAt" TIMESTAMP(3),
ADD COLUMN     "voidedById" TEXT;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
