-- Backfill: sales returned before Order.returnedAt existed have a RETURN stock
-- movement but a null returnedAt, so revenue queries (countedOrderWhere)
-- would still count them. Stamp returnedAt from the earliest RETURN movement.
-- Only COMPLETED orders are touched: voided orders also restored stock, but
-- they are not returns. Safe to re-run: rows that already have a value are skipped.
UPDATE "Order" AS o
SET "returnedAt" = m."returnedAt"
FROM (
    SELECT "orderId", MIN("createdAt") AS "returnedAt"
    FROM "StockMovement"
    WHERE "type" = 'RETURN' AND "orderId" IS NOT NULL
    GROUP BY "orderId"
) AS m
WHERE o."id" = m."orderId"
  AND o."status" = 'COMPLETED'
  AND o."returnedAt" IS NULL;
