# Migration log

## Step 1: Catalog category tabs boundary

- `src/features/admin/product/components/list/category-tabs.tsx` -> `src/features/catalog/components/category-tabs.tsx`

## Step 2: Shared stock movement definitions

- Duplicate movement labels and type -> `src/shared/lib/stock-movement.ts` and `src/shared/types/stock-movement.ts`

## Step 3: Move reusable social icon out of layout

- `src/layouts/store/store-footer.tsx` (`FacebookIcon`) -> `src/shared/components/facebook-icon.tsx`

## Step 4: Move admin navigation data into its feature

- `src/layouts/admin/admin-sidebar.tsx` (`ADMIN_NAV_ITEMS`) -> `src/features/admin/navigation.ts`

## Step 5: Consolidate date formatter definitions

- Local `Intl.DateTimeFormat` instances and the `fmt` wrapper -> `src/shared/lib/format.ts`

## Step 6: Share inventory stock state rules

- Stock-state type, labels, styles, and threshold helper -> `src/shared/types/stock-state.ts` and `src/shared/lib/stock-state.ts`

## Step 7: Move reusable admin shell components into the admin feature

- `src/layouts/admin/admin-page.tsx` -> `src/features/admin/components/admin-page.tsx`
- `src/layouts/admin/admin-page-content.tsx` -> `src/features/admin/components/admin-page-content.tsx`
- `src/layouts/admin/admin-page-header.tsx` -> `src/features/admin/components/admin-page-header.tsx`
- `src/layouts/admin/admin-sidebar-provider.tsx` -> `src/features/admin/components/admin-sidebar-provider.tsx`

## Step 8: Move application provider composition out of shared

- `src/shared/components/providers.tsx` -> `src/app/providers.tsx`
