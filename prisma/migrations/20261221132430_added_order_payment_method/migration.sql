/*
  Warnings:

  - A unique constraint covering the columns `[clientRequestId]` on the table `Order` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'EWALLET', 'CARD', 'OTHER');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "amountTendered" DECIMAL(12,2),
ADD COLUMN     "changeGiven" DECIMAL(12,2),
ADD COLUMN     "clientRequestId" VARCHAR(64),
ADD COLUMN     "paymentMethod" "PaymentMethod";

-- CreateIndex
CREATE UNIQUE INDEX "Order_clientRequestId_key" ON "Order"("clientRequestId");
