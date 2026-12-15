-- CreateEnum
CREATE TYPE "OrderSource" AS ENUM ('ONLINE', 'WALK_IN');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "source" "OrderSource" NOT NULL DEFAULT 'ONLINE';
