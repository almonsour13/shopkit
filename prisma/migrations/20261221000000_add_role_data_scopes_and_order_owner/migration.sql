ALTER TABLE "Role" ADD COLUMN "dataScopes" JSONB NOT NULL DEFAULT '{"sales":"OWN"}'::jsonb;
ALTER TABLE "Order" ADD COLUMN "createdById" TEXT;
CREATE INDEX "Order_createdById_idx" ON "Order"("createdById");
ALTER TABLE "Order" ADD CONSTRAINT "Order_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
UPDATE "Order" SET "createdById" = "reviewedById" WHERE "source" = 'WALK_IN' AND "reviewedById" IS NOT NULL;
UPDATE "Role" SET "dataScopes" = '{"sales":"ALL"}'::jsonb WHERE "slug" IN ('super-admin', 'manager');
UPDATE "Role" SET "dataScopes" = '{"sales":"OWN"}'::jsonb WHERE "slug" IN ('cashier', 'stock-keeper');
