-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "returnedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Order_status_returnedAt_idx" ON "Order"("status", "returnedAt");
