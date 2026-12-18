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

## Step 9: Normalize feature filenames and component exports

- `src/features/admin/inventory/hooks/use-admin-inventor-summary.ts` -> `use-admin-inventory-summary.ts`
- `src/features/auth/schemas.ts` -> `src/features/auth/schema.ts`
- `src/features/order/schemas.ts` -> `src/features/order/schema.ts`
- Standardized shared UI component exports as named exports and feature components as defaults, retaining named barrel surfaces.
- Converted application-relative imports under `src/` to the configured `@/` alias.

## Step 10: Add shared UI and data primitives

- Added shared `EmptyState`, `ErrorState`, `MoneyText`, `DateText`, and `ProductGrid` components; extended `TableSkeleton` with accessible labels and optional layout props.
- Replaced the `cn` package bridge with the project-owned `clsx` + `tailwind-merge` utility.
- Centralized category query-key roots, admin category keys, inventory feature types, and shared stock type exports.
- Removed the unused `DetailsSection` component after confirming it had no consumers.

## Step 11: Correct shared boundaries and server data ownership

- `src/features/admin/navigation.ts` -> `src/shared/lib/admin-navigation.ts`; storefront auth UI no longer imports admin feature code.
- Added typed shared Prisma projections in `src/shared/lib/prisma/selects.ts`.
- Added `src/features/catalog/server.ts` and moved public catalog query/data access out of route handlers while preserving route URLs, response bodies, status codes, ordering, and Decimal mapping.

API response payloads and inventory transaction behavior were preserved. The product validation envelope is consistently `{ message, fieldErrors? }`, and order creation and restocking use guarded/atomic updates with inventory movements recorded in the same transaction. Regression coverage lives in `tests/api/admin/admin.contract.test.ts`, `tests/api/admin/inventory.contract.test.ts`, and `tests/api/order.contract.test.ts`.

## Step 12: Migrate the auth feature

- Added `src/features/auth/constants.ts`, `src/features/auth/query-keys.ts`, and auth hooks for session reads, login, logout, and password changes.
- Routed auth API access through feature hooks and exported auth UI through `src/features/auth/index.ts`.
- Added the shared `src/shared/components/form-alert.tsx` used by the login and password forms, and extracted the login password control to keep the form within the component size limit.
- Standardized login, password, and session error responses from `{ error }` to `{ message }`, preserving status codes, success payloads, validation order, and route URLs.
- No files were renamed or moved in this phase.

## Step 13: Separate contract tests from application source

- `src/app/api/admin/admin.contract.test.ts` -> `tests/api/admin/admin.contract.test.ts`
- `src/app/api/admin/categories.contract.test.ts` -> `tests/api/admin/categories.contract.test.ts`
- `src/app/api/admin/dashboard.contract.test.ts` -> `tests/api/admin/dashboard.contract.test.ts`
- `src/app/api/admin/inventory.contract.test.ts` -> `tests/api/admin/inventory.contract.test.ts`
- `src/app/api/admin/uploads.contract.test.ts` -> `tests/api/admin/uploads.contract.test.ts`
- `src/app/api/auth/login.contract.test.ts` -> `tests/api/auth/login.contract.test.ts`
- `src/app/api/auth/password.contract.test.ts` -> `tests/api/auth/password.contract.test.ts`
- `src/app/api/catalog.contract.test.ts` -> `tests/api/catalog.contract.test.ts`
- `src/app/api/order.contract.test.ts` -> `tests/api/order.contract.test.ts`
- `src/features/auth/login-rate-limit.contract.test.ts` -> `tests/features/auth/login-rate-limit.contract.test.ts`
- `src/features/auth/session.contract.test.ts` -> `tests/features/auth/session.contract.test.ts`
- `src/shared/lib/storage.contract.test.ts` -> `tests/shared/lib/storage.contract.test.ts`
- Updated Vitest discovery to run contract tests from `tests/`.

## Step 14: Separate server infrastructure and application config

- `src/shared/lib/prisma.ts` -> `src/server/infrastructure/prisma.ts`
- `src/shared/lib/prisma/selects.ts` -> `src/server/infrastructure/prisma/selects.ts`
- `src/shared/lib/storage.ts` -> `src/server/infrastructure/storage.ts`
- `src/shared/lib/http.ts` -> `src/server/infrastructure/http.ts`
- `src/shared/lib/app-config.ts` -> `src/config/app-config.ts`
- `src/shared/lib/store-info.ts` -> `src/config/store-info.ts`
- `src/shared/lib/site-url.ts` -> `src/config/site-url.ts`
- Updated application and test imports to the new paths; kept the HTTP helper in the server infrastructure namespace and marked the site URL config as server-only.
- Corrected `.env.example` to document that image uploads require a Vercel Blob token in every environment.

## Step 15: Normalize remaining handwritten component props

- Replaced inline anonymous prop object types with named `XProps` types in inventory movement/stock rows, inventory and product detail cards, catalog product view, order item rows, admin sidebar provider, app providers, and admin route layouts.
- No runtime behavior, rendered markup, API contracts, routes, or database behavior changed.

## Step 16: Split catalog product detail responsibilities

- Extracted product image selection and gallery UI to `src/features/catalog/components/product-gallery.tsx`.
- Extracted stock status presentation to `src/features/catalog/components/product-stock-status.tsx` and quantity selection/add-to-order UI to `src/features/catalog/components/product-purchase-panel.tsx`.
- Moved the detail page loading state to `src/features/catalog/components/product-detail-skeleton.tsx`.
- Centralized the catalog low-stock threshold in `src/features/catalog/constants.ts` for the product tile and purchase panel.
- Kept product detail loading, error, not-found, breadcrumb, and descriptive content in the page component.
- No runtime behavior, rendered markup, API contracts, routes, or database behavior changed.

## Walk-in POS order source

- Added `OrderSource` (`ONLINE`, `WALK_IN`) and `Order.source @default(ONLINE)` to `prisma/schema.prisma`; `OrderItem.unitCost` already existed and is populated for walk-in items.
- Migration note: do not edit an existing migration by hand. Generate and review a new migration from this schema change using `pnpm exec prisma migrate dev --name add_order_source` in a development database. The migration must add the `OrderSource` enum and non-null `Order.source` column with `ONLINE` as its default so existing rows remain classified as online. Deploy the reviewed migration with the repository's normal migration release process.
- Added the URL `/admin/orders/new` and the `POST /api/admin/orders` method. Both are additions; existing route URLs and GET behavior remain unchanged.

### Audit findings

- Application imports under `src/` use `@/` aliases; no bare `cn` imports or shared-to-feature/layout dependencies were found.
- No inline query-key arrays or direct API calls from feature components were found.
- Remaining inline prop typing is limited to the generated shadcn chart helper and uses Next.js route-layout `LayoutProps` in the framework entrypoint.
- Handwritten feature components still exceed the project’s approximate 150-line guideline (notably catalog product detail, checkout, visit-us, product image upload/form field, stock dialog, order panel, dashboard sales trend, category dialog, and order status dialog). These need responsibility-based splits in subsequent feature-focused passes.
- The product validation error contract and order/restock transaction safeguards were verified in the current source and contract tests. Keep the `{ message, fieldErrors? }` envelope consistent and preserve the guarded order decrement and atomic restock transactions.

## Step 17: Apply approved content-audit updates

- Added `src/config/route-metadata.ts` and route-specific titles/descriptions for storefront and admin pages while retaining the root title template and admin no-index policy.
- Standardized reviewed error copy, password-change success punctuation, cost/quantity/action table labels, explicit item counts in product toasts, and full “Maximum” wording for order and stock limits.
- Added explicit add-product/create-order actions to the unfiltered inventory and orders empty states.
- Replaced generic history-based back actions with predictable links from order details and product forms.
- Owner verified the displayed address/map, Facebook link, opening hours, stock-on-shelf wording, payment and pickup/delivery terms, and Messenger contact process; existing values and copy remain unchanged.
- Rejection/cancellation copy remains neutral and does not assert reversibility.

## Step 18: Normalize remaining off-scale button dimensions

- `src/shared/components/ui/button.tsx`: replaced the custom `text-[15px]` size with `text-base` and the nonstandard `size-4.5` icon size with nearest Tailwind spacing utility `size-4` in the XL and icon-XL variants.
- No API, interaction, route, or business behavior changed.

## Step 19: Share the product gallery

- `src/features/catalog/components/product-gallery.tsx` -> `src/shared/components/product-gallery.tsx` (merged into the existing shared gallery; used by the storefront product page and the admin product details page).
- No route, API, or database changes.
