# Migration log

## Step 1: Catalog category tabs boundary

- `src/features/admin/product/components/list/category-tabs.tsx` -> `src/features/catalog/components/category-tabs.tsx`

## Step 2: Shared stock movement definitions

- Duplicate movement labels and type -> `src/shared/lib/stock-movement.ts` and `src/shared/types/stock-movement.ts`
