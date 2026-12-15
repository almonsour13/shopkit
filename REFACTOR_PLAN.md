# Shopkit source refactor plan

## Status and scope

Phase 1 only. No source files, configuration, routes, dependencies, or migration files were changed. The source inventory contains 265 tracked paths (about 18,996 lines). The existing `MIGRATION.md` documents eight prior migration steps; the current tree already reflects those moves, so they are recorded below as completed history, not proposed work to repeat.

The complete tracked source audit is now line-by-line: all 265 tracked files under `src/` (18,996 lines), including route handlers, tests, feature components, shared utilities, and layouts. The 15 untracked/generated Prisma files present in the working tree were excluded from the audit and remain out of refactor scope. Whole-tree searches were also used to cross-check imports, exports, query keys, API access/error shapes, constants, and dynamic imports. Do not change behavior, API response payloads, copy, or visible UI in this refactor except for separately approved bug fixes; ask before any API response-shape or database-behavior change. Read every touched file immediately before editing.

## 1. Naming and export inconsistencies

| File | Issue | Planned fix |
| --- | --- | --- |
| `src/features/admin/inventory/hooks/use-admin-inventor-summary.ts` | Filename misspells “inventory”; the export is `useAdminInventorySummary`. | Rename to `use-admin-inventory-summary.ts`; update every import with the rename. |
| `src/features/auth/schemas.ts`, `src/features/order/schemas.ts` | Feature-level validation files use plural `schemas.ts`, while the prescribed feature convention is `schema.ts`. | Rename to `schema.ts` and update all import paths. Keep the multiple schema exports within each file. |
| `src/shared/components/{back-button,content-container,details-section,facebook-icon,logo,scroll-area-edge-fade,search-input,section,table-skeleton}.tsx` | Shared components mix default exports with named exports (`ProductImage`, `ProductGallery`, `ThemeProvider`, `ModeToggle`). | Make shared component exports named; update all imports. Keep the shadcn `ui/` components’ existing named-export convention. |
| `src/features/auth/components/{auth-provider,authenticated-store-banner,change-password-form,login-form}.tsx`, `src/features/order/components/{checkout-dialog,order-sheet}.tsx`, `src/features/catalog/components/{product-filters,product-tile}.tsx` | Feature components mix named and default exports, while most feature components/pages use default exports. | Use default exports for feature components/pages and named exports for hooks, types, and constants; keep barrels as named re-export surfaces. |
| `src/features/admin/category/components/add-category-dialog.tsx`, `src/features/admin/inventory/components/stock/inventory-empty-state.tsx`, `src/features/admin/orders/components/list/{order-row,orders-empty-state}.tsx`, `src/features/admin/product/components/list/{new-product-link,products-empty-state}.tsx`, `src/features/catalog/components/product-tile.tsx`, `src/shared/components/details-section.tsx` | Some component props are anonymous inline object types, rather than named `XProps` types. | Add named `type XProps` declarations and destructure props in component signatures. |
| Many files under `src/features/` and `src/shared/` | Relative `./` and `../` imports remain (including shared-to-shared imports); project rules require `@/` aliases. | Convert application imports to `@/` paths, ordered React/Next, third party, `@/`; retain relative syntax only where the approved rules explicitly allow it (none currently do). |
| `src/shared/lib/utils.ts` | The only bare `"cn"` package re-export remains here. All other callers already use the shared module. | Replace the bridge with the project-owned helper built from `clsx` and `tailwind-merge`; add those as direct dependencies if absent. All application call sites continue importing `cn` from `@/shared/lib/utils`. |
| `src/features/home/constants.ts` | Contains a duplicate `DAY_NAMES` and an apparently unused `SHOP` placeholder that disagrees with the live `STORE_INFO`. | Retain one `DAY_NAMES` in `src/shared/lib/store-info.ts`; verify references, then remove the unused duplicate and placeholder. Keep `TILE_GRID` in a home-owned constants module rather than exporting it from a component. |
| `src/shared/types/index.ts` | Barrel omits the already shared `stock-state` and `stock-movement` types. | Re-export both from the shared barrel and use the barrel where it improves clarity. |
| `src/features/admin/product/query-keys.ts` | Defines an extra `categoryKeys` object that is not used by the admin category hooks; category hooks use the catalog public key export. | Remove the dead duplicate after confirming all references. Keep one explicit category-key ownership plan (see boundary and query-key sections). |

All filenames found in `src/` are already lowercase; App Router special filenames (`page.tsx`, `route.ts`, `layout.tsx`, `error.tsx`, `not-found.tsx`) and parenthesized route groups are intentional and will not be renamed.

## 2. Duplicated patterns

| Pattern | Where it appears | Planned consolidation |
| --- | --- | --- |
| Empty-state layout, with resource-specific copy/actions | `features/admin/orders/components/list/orders-empty-state.tsx`; `features/admin/product/components/list/products-empty-state.tsx`; `features/admin/inventory/components/stock/inventory-empty-state.tsx` | Use a shared layout primitive; retain each feature wrapper’s copy, filter behavior, and action. |
| Retryable error panel/button | `features/admin/dashboard/components/metrics-grid.tsx`; `features/admin/dashboard/components/dashboard-card.tsx`; admin product, order, and inventory list/detail pages; `features/catalog/components/product-catalog.tsx`; `features/catalog/pages/product-detail-page.tsx`; `features/home/components/featured-products.tsx`; product revenue and stock-history cards | Add a shared retryable `ErrorState`; preserve current styles and messages through props/wrappers. |
| Repeated table loading skeleton | `shared/components/table-skeleton.tsx`, used by `features/admin/product/pages/admin-products-page.tsx`, `features/admin/orders/pages/orders-page.tsx`, `features/admin/inventory/pages/admin-inventory-page.tsx`, and `features/admin/inventory/pages/admin-stock-movements-page.tsx` | Keep one component; add typed `label`, optional `rowCount`, and `className` props so its accessible label matches each table. |
| Money formatting repeated inline | `shared/lib/format.ts` formatter used in admin dashboard, product, order, catalog and order-cart UI, plus Messenger message construction. | Keep `formatMoney` as the single formatter; add a presentational `MoneyText` for repeated JSX uses. Do not replace formatter calls in plain-text message generation. |
| Date formatting repeated inline | `shared/lib/format.ts` formatters used in admin orders, inventory, product details, profile, and dashboard; dashboard trend and store-hours UI have special date formats/time zones. | Keep formatter functions as the source of truth; add `DateText` only for standard medium/long display cases. Leave chart labels and store timezone calculations specialized. |
| Product-grid wrapper/skeleton layout | `features/home/components/featured-products.tsx`, `features/home/components/best-sellers.tsx`, and `features/catalog/components/product-catalog.tsx` | Add a shared grid wrapper that accepts children and pass-through classes/ARIA state; keep loading and product-tile content feature-owned. |
| Repeated stock movement labels/type definitions | `shared/lib/stock-movement.ts`, `shared/types/stock-movement.ts`; consumed by inventory, dashboard, and product-history UI. | Already centralized according to existing `MIGRATION.md`; retain one source and delete only any confirmed stale duplicate. `TYPE_LABELS` was not found in the current `src/` tree. |
| Repeated day names / store configuration | `shared/lib/store-info.ts` and `features/home/constants.ts`; home uses the shared `DAY_NAMES` and `STORE_INFO`. | Keep only shared store data; remove unused/stale `SHOP` and local day-name duplicate after reference check. |
| Repeated Prisma query shape fragments | Product/category selections and first-image selection appear in `src/app/api/products/route.ts`, `src/app/api/products/best-sellers/route.ts`, `src/app/api/products/[id]/route.ts`, `src/app/api/admin/products/route.ts`, and `src/app/api/admin/dashboard/top-products/route.ts`. | Extract only identical typed selects/mappers (for example first-position image and repeated category projection) into server-only shared helpers; keep separate projections where API shapes differ. Decimal-to-number mapping remains server-side. |
| Query-key declarations | Factories exist in catalog, admin product, admin orders, admin inventory, and admin dashboard. Query hooks consume these factories; no inline `queryKey: [...]` or invalidation arrays were found. `categoryKeys.admin()` currently lives in the catalog factory and is consumed by admin category hooks. | Keep a factory per feature. Move the admin-category key into `features/admin/category/query-keys.ts`; keep common category root/invalidation semantics in a feature-neutral shared key helper if needed. Remove the unused `categoryKeys` from the admin product factory. No query key is to be inlined. |

## 3. Boundary violations

1. **Storefront-to-admin dependency:** `src/features/auth/components/authenticated-store-banner.tsx` is rendered in the store layout and imports `ADMIN_NAV_ITEMS` from `@/features/admin`. Move the nav item type/data from `src/features/admin/navigation.ts` to `src/shared/lib/admin-navigation.ts`; update the admin sidebar and auth banner. Shared contains only the plain typed nav metadata and Lucide icon references; it must not import a feature or layout.
2. **Admin category key ownership is reversed:** `src/features/admin/category/hooks/use-admin-categories.ts` imports `categoryKeys` from the catalog public barrel, where `categoryKeys.admin()` is defined. Put the admin key in the admin category feature; retain the common invalidation root so creating a category refreshes both storefront and admin caches. The existing public-barrel import is not an internal-import violation, but the key’s ownership is misleading.
3. **Shared boundary currently passes:** no `src/shared/` imports from `features/` or `layouts/` were found. Preserve this invariant.
4. **Feature imports:** sibling-feature references found use feature barrel exports (`@/features/admin/product`, `@/features/admin/orders`, `@/features/catalog`, or `@/features/admin`). Keep them public; do not replace with internal cross-feature paths. Storefront/catalog/home/order must never gain an admin import.
5. **App boundary:** App Router pages are generally thin render/redirect wrappers. API handlers still contain query construction and response mapping; consolidate repeated server logic into feature-owned server modules/helpers while retaining `src/app` as the HTTP/route boundary.

## 4. Proposed shared components

Every component has named `XProps`, `className` pass-through merged with `cn`, and unchanged semantic markup/copy. Existing feature-specific wrappers remain responsible for text and business rules.

| Component | Typed props | Files that will use it |
| --- | --- | --- |
| `EmptyState` | `type EmptyStateProps = { children: ReactNode; action?: ReactNode; className?: string }` | `features/admin/orders/components/list/orders-empty-state.tsx`; `features/admin/product/components/list/products-empty-state.tsx`; `features/admin/inventory/components/stock/inventory-empty-state.tsx` |
| `ErrorState` | `type ErrorStateProps = { message: string; onRetry?: () => void; retryLabel?: string; className?: string }` | `features/admin/dashboard/components/metrics-grid.tsx`; admin product/order/inventory pages; `features/admin/product/components/details/revenue-card.tsx`; `features/admin/product/components/details/stock-history-card.tsx`; `features/catalog/components/product-catalog.tsx`; `features/catalog/pages/product-detail-page.tsx`; `features/home/components/featured-products.tsx` |
| `MoneyText` | `type MoneyTextProps = { value: string \| number \| null \| undefined; className?: string }` | `features/admin/orders/components/list/order-row.tsx`; admin order summary/items; admin product row/form/detail cards; admin dashboard metrics/recent-orders/top-products/sales-trend; `features/order/components/order-panel.tsx`; `features/order/components/checkout-dialog.tsx`; `features/catalog/components/product-tile.tsx`; `features/catalog/pages/product-detail-page.tsx` |
| `DateText` | `type DateTextProps = { value: Date \| string; variant?: "medium" \| "long"; className?: string }` | `features/admin/inventory/components/movements/stock-movements-table.tsx`; admin recent orders/stock activity; admin product details/stock history; admin account profile; admin order row/hero/timeline. Chart and timezone-specific formatting remain local. |
| `ProductGrid` | `type ProductGridProps = { children: ReactNode; className?: string; ariaBusy?: boolean; label?: string }` | `features/home/components/featured-products.tsx`; `features/home/components/best-sellers.tsx`; `features/catalog/components/product-catalog.tsx` |
| `TableSkeleton` (extend existing) | `type TableSkeletonProps = { label: string; rowCount?: number; className?: string }` | `features/admin/product/pages/admin-products-page.tsx`; `features/admin/orders/pages/orders-page.tsx`; `features/admin/inventory/pages/admin-inventory-page.tsx`; `features/admin/inventory/pages/admin-stock-movements-page.tsx` |

Do not add generic `StatBlock`, `RowActionsMenu`, or `TablePagination` until a second concrete consumer with the same behavior is confirmed; avoid abstraction for appearance alone. Existing `Section`, `ProductImage`, and `DetailsSection` remain shared only where their usage scan proves two or more consumers. Verify unused shared components before deleting them.

## 5. Proposed final folder tree

```text
src/
  app/                              # preserve all URL and API route segments
    (auth)/login/page.tsx
    (store)/...                     # thin page/layout wrappers
    admin/(dashboard)/...            # thin page/layout wrappers
    api/...                          # HTTP handlers only
    providers.tsx
  features/
    admin/
      account/{components}/
      category/{components,hooks,query-keys.ts,schema.ts,index.ts}
      dashboard/{components,hooks,pages,query-keys.ts}/
      inventory/{components,hooks,pages,query-keys.ts,constants.ts,types.ts}/
      orders/{components,hooks,pages,query-keys.ts,constants.ts}/
      product/{components,hooks,pages,query-keys.ts,constants.ts,schema.ts,server.ts}/
      components/                    # admin-only shell/page primitives
      index.ts
    auth/{components,pages,api.ts,schema.ts,session.ts,types.ts,index.ts}/
    catalog/{components,hooks,pages,query-keys.ts,server.ts,index.ts}/
    home/{components,pages,constants.ts}/
    order/{components,hooks,store,schema.ts,index.ts}/
  layouts/
    admin/admin-sidebar.tsx          # layout shells only
    store/{store-header,store-footer}.tsx
  shared/
    components/
      ui/                             # shadcn components
      {date-text,empty-state,error-state,money-text,product-grid}.tsx
      table-skeleton.tsx
    hooks/
    lib/
      admin-navigation.ts
      format.ts
      prisma/{selects,mappers}.ts
      query-keys/category-keys.ts
      ...
    types/
      {category,index,order,pagination,product,stock-movement,stock-state}.ts
```

Structural rationale:
- Preserve `src/app` path segments and keep route wrappers in place: no URL or HTTP method changes.
- Put `admin-navigation` under `shared` because both admin shell and store-rendered auth banner need it; avoids storefront importing admin feature code.
- Add `features/admin/category/query-keys.ts` and `features/admin/inventory/types.ts` so domain keys/types are owned by their feature rather than a neighboring hook or the catalog feature.
- Keep query/data code in feature-owned `server.ts` modules; add only typed shared Prisma projections/mappers for identical shapes.
- Add the listed shared component files only for repeated UI behavior; keep feature-specific content, data fetching, and actions in feature wrappers.
- Keep shadcn wrappers in `shared/components/ui`; do not hand-edit or relocate the generated Prisma client.

## 6. Rename and move map

### Already applied (from current `MIGRATION.md`; do not rerun)

| Old path or symbol | Current path | Status |
| --- | --- | --- |
| `src/features/admin/product/components/list/category-tabs.tsx` | `src/features/catalog/components/category-tabs.tsx` | Applied |
| `FacebookIcon` in `src/layouts/store/store-footer.tsx` | `src/shared/components/facebook-icon.tsx` | Extracted; source layout remains |
| `ADMIN_NAV_ITEMS` in `src/layouts/admin/admin-sidebar.tsx` | `src/features/admin/navigation.ts` | Extracted; source layout remains |
| `src/layouts/admin/admin-page.tsx` | `src/features/admin/components/admin-page.tsx` | Applied |
| `src/layouts/admin/admin-page-content.tsx` | `src/features/admin/components/admin-page-content.tsx` | Applied |
| `src/layouts/admin/admin-page-header.tsx` | `src/features/admin/components/admin-page-header.tsx` | Applied |
| `src/layouts/admin/admin-sidebar-provider.tsx` | `src/features/admin/components/admin-sidebar-provider.tsx` | Applied |
| `src/shared/components/providers.tsx` | `src/app/providers.tsx` | Applied |
| Duplicate stock movement labels/type | `src/shared/lib/stock-movement.ts`; `src/shared/types/stock-movement.ts` | Consolidated; source fragments, not whole-file moves |

### Proposed pending moves/renames

| Old path | New path | Reason |
| --- | --- | --- |
| `src/features/admin/inventory/hooks/use-admin-inventor-summary.ts` | `src/features/admin/inventory/hooks/use-admin-inventory-summary.ts` | Correct spelling; match `useAdminInventorySummary`. |
| `src/features/auth/schemas.ts` | `src/features/auth/schema.ts` | Standardize feature schema filename. |
| `src/features/order/schemas.ts` | `src/features/order/schema.ts` | Standardize feature schema filename. |
| `src/features/admin/navigation.ts` | `src/shared/lib/admin-navigation.ts` | Remove the storefront-auth-banner to admin-feature dependency. |

### Ready-to-run `git mv` script

Run only after approving this plan, from repository root. This script performs path operations only; update imports in the same mechanical step, and keep rename and move commits separate as specified in `AGENTS.md`.

```bash
#!/usr/bin/env bash
set -euo pipefail

# Step A — filename renames only
git mv src/features/admin/inventory/hooks/use-admin-inventor-summary.ts \
  src/features/admin/inventory/hooks/use-admin-inventory-summary.ts
git mv src/features/auth/schemas.ts src/features/auth/schema.ts
git mv src/features/order/schemas.ts src/features/order/schema.ts

# Step B — file move only
git mv src/features/admin/navigation.ts src/shared/lib/admin-navigation.ts
```

The script intentionally excludes already-applied moves above. It does not modify import contents, route files, or behavior.

## 7. Risks and constraints

| Area | Audit finding | Guardrail |
| --- | --- | --- |
| Dynamic imports | No `dynamic()` or `import()` calls found under `src/`. | Re-run the search after the full move; update any later-added lazy import path. |
| `src/app` route segments | App Router includes route groups, static routes, and dynamic `[id]` / `[number]` segments. | No route files or folders are in the move map. URL impact: none planned. Do not move anything under `src/app` without a route-by-route URL impact review. |
| API response shapes | Product create/update handlers return `{ error, fieldErrors }` for some failures; other handlers return `{ message }`. The Axios client reads `data.message`, so product validation errors can fall back to a generic message. | This is a confirmed inconsistency/bug. Standardizing to `{ message, fieldErrors? }` changes an API contract and existing contract tests; stop and get explicit approval before changing response payloads. |
| API validation/query order | Product POST routes authenticate, parse JSON, validate, then mutate; other handlers use different local parsing/query code. Several route handlers contain query mapping. | Preserve auth → parse/validate → query → map → respond. Move only shared logic without changing status, body, ordering, or side effects; cover with contract tests. |
| Order creation transaction | `src/app/api/order/route.ts` returns `null` from its transaction callback when a conditional stock decrement affects zero rows, after creating the order and possibly processing earlier lines. Returning normally commits the transaction, so a concurrent stock change can leave an order and partial stock movements despite a 409 response. | Treat this as a correctness/data-integrity bug, separate from structural refactoring. Roll back the transaction on any failed line, then return the existing conflict contract outside it; add a concurrent/rollback regression test. Obtain approval before changing database behavior. |
| Manual restock transaction | `src/app/api/admin/products/[id]/stock/route.ts` reads stock before opening the transaction, computes an absolute replacement, then writes it inside the transaction. A concurrent stock change can be overwritten and the recorded `stockAfter` can be stale. | Separate bug fix: use an atomic increment and derive the movement’s resulting balance in a concurrency-safe transaction; add a regression test and request approval before changing database behavior. |
| Prisma selects/mappers | Repeated image/category selections exist; endpoint projections are not all identical. | Extract only structurally identical selections; do not add/remove response fields. Keep Decimal conversion on the server. Do not touch migrations or `src/generated`. |
| `next.config.ts` | Existing config enables Cache Components, partial prefetching, and a Turbopack CSS loader; no alias or route configuration is present. | No config change is proposed. If later needed, consult installed Next 16.5 docs in `node_modules/next/dist/docs/` first. |
| `tsconfig.json` paths | `@/*` maps to `./src/*`. | Keep this alias stable; import rewrites must resolve through it. No `paths` edit proposed. |
| Middleware/proxy | No root or `src/` `middleware.*` or `proxy.*` entrypoint was found. | No middleware behavior change is planned; recheck before implementation if one is added. |
| Component sizes | Handwritten UI files above ~150 lines include `features/catalog/pages/product-detail-page.tsx` (397), `features/catalog/components/product-catalog.tsx` (262), `features/order/components/checkout-dialog.tsx` (261), `features/admin/product/components/product-image-upload.tsx` (256), `features/home/components/visit-us.tsx` (244), `features/admin/product/components/form/product-images-field.tsx` (241), `features/admin/product/components/add-stock-dialog.tsx` (231), `features/order/components/order-panel.tsx` (214), `features/admin/dashboard/components/sales-trend-card.tsx` (206), `features/admin/orders/components/order-status-dialog.tsx` (185), `features/admin/inventory/components/movements/stock-movements-table.tsx` (180), `features/admin/dashboard/components/metrics-grid.tsx` (179), `features/admin/product/pages/product-form-page.tsx` (172), `features/admin/dashboard/components/inventory-attention-card.tsx` (169), `src/layouts/admin/admin-sidebar.tsx` (168), `features/auth/components/login-form.tsx` (167), and `features/admin/product/components/form/basic-info-card.tsx` (162). | Split handwritten components by responsibility during each feature migration after reading the full file; do not split shadcn wrappers or contract tests solely to meet the line count. |
| Dependency/runtime | `cn` is a current dependency; `clsx` and `tailwind-merge` are not direct dependencies. | If replacing the bare `cn` bridge, install and lock the chosen helper dependencies before importing them. Do not add a fallback concatenation implementation that changes class conflict behavior. |

## 8. Proposed order of work and commits

1. **Baseline** — confirm clean working tree and run `pnpm exec tsc --noEmit` plus `pnpm lint`; record existing diagnostics before editing.
2. **Step A, filename renames only** — perform the three rename rows above with `git mv`, update imports/exports only, run typecheck and lint. Commit: `refactor: rename files to kebab-case`.
3. **Step B, file moves only** — move `navigation.ts` to shared, update imports/exports only, run typecheck and lint. Commit: `refactor: move shared code out of layouts and admin`.
4. **Shared foundations** — add the agreed shared components, `cn` implementation, category query-key base, typed Prisma select/mapper helpers, and inventory feature types; remove confirmed duplicate/dead definitions. No feature migration in this commit. Run typecheck, lint, and focused contract tests. Commit: `refactor(shared): extract reusable components and query keys`.
5. **Feature migration, one feature per commit** — recommended order: `auth`, `catalog`, `home`, `order`, `admin/category`, `admin/product`, `admin/orders`, `admin/inventory`, `admin/dashboard`. Apply import/export, hooks-only API, constants, component-size, query keys, and API handler rules only within the selected feature and its direct route/hook contracts. Run typecheck and lint (plus relevant contract tests) after each. Commit each as `refactor(<feature>): migrate to shared components and conventions`.
6. **Contract decision gate** — before normalizing `{ error }` to `{ message }`, request approval because this changes API response shape. If approved, update route handlers, client error parsing, and contract tests together; otherwise preserve the existing payload and record the exception.
7. **Final audit and migration notes** — search all listed violations again, complete `MIGRATION.md` with every actual `old path -> new path`, verify `pnpm exec tsc --noEmit` and `pnpm lint`, then commit: `docs: finalize migration notes`.

## Separate bug findings (not fixed in Phase 1)

- `src/features/admin/components/admin-page-header.tsx` contains class tokens `staicky` and `border-ba`; these appear to be typos for `sticky` and `border-b`, so the intended sticky/border styling may not apply. Treat this as a narrowly scoped bug fix and report it separately from the refactor.
- Product API errors use `error` while the client expects `message`; see the explicit response-shape approval gate above.
- `src/app/api/order/route.ts` can commit an order and partial stock decrements when a conditional decrement fails because the transaction callback returns `null` rather than throwing. See the transaction-integrity row above; approval is required before a database-behavior fix.
- `src/app/api/admin/products/[id]/stock/route.ts` reads stock outside its transaction and later writes an absolute count, so concurrent inventory changes can be lost and the stock movement can record a stale balance. See the restock row above; approval is required before a database-behavior fix.
- `features/home/constants.ts` contains unused stale `SHOP` placeholder data and a duplicate day-name constant; remove only after reference confirmation.

## Phase 1 verification

- Completed a line-by-line review of all 265 tracked `src/` files (18,996 lines); the 15 ignored/generated Prisma client files were excluded and not edited.
- No application source/config was changed. Only this audit plan was updated.
- The working tree was clean before the plan update; the current branch remains `v0/restructure-category-tabs`.
- Typecheck and lint were not run because this phase only updates the audit plan; run them at the baseline before Phase 2.
- Wait for explicit approval before applying the structural plan or either database-behavior bug fix.
