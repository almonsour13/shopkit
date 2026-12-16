# Project rules for the restructure

## Role
Senior full-stack engineer doing a consistency refactor and restructure of this Next.js project. Behavior stays identical. Folder structure, file names, code organization and duplication change. You may rename, move, split and merge files.

## Stack
- Next.js (App Router), TypeScript (strict), Tailwind CSS
- shadcn/ui on base-ui (use `render` and `nativeButton`, not `asChild`)
- TanStack Query, react-hook-form + zod, Zustand (order store), axios (`api`), sonner
- Prisma + PostgreSQL, client generated at `src/generated/prisma`
- Lucide icons, Recharts via the shadcn `chart` component

## Starting structure (improve only with justification)
```
src/
  app/                    routes only; thin pages and API route handlers
  features/<feature>/
    components/  hooks/  pages/  constants.ts  schema.ts
  layouts/<admin|store>/  shell components
  shared/
    components/ (+ ui/ for shadcn)  hooks/  lib/  types/
```

## Goals
1. One naming convention for files, folders, components, hooks, types, constants.
2. Clear folder structure with correct boundaries.
3. Extract every repeated UI pattern into a reusable component.
4. Remove duplicated logic, constants and types.
5. Consistent API, hook and query-key patterns.
6. No behavior, markup, copy or visual changes unless fixing a clear bug (report each bug separately).

## Restructure rules
- Dependency direction: `app` -> `features` -> `shared`. `layouts` may use `features` and `shared`.
- `shared` never imports from `features` or `layouts`.
- A feature never imports another feature's internals. Code used by two features moves to `shared`, or becomes a public export via the owning feature's `index.ts`.
- Storefront code never imports admin code.
- Nothing reusable lives in `layouts/` (icons, nav constants, helpers move to `shared` or the owning feature).
- Every feature folder has the same internal layout unless justified.
- Files in `src/app` stay thin: render a page component or handle a request, no business logic.
- Co-locate by default; move up only when a second consumer appears.
- Every rename or move is recorded as `old path -> new path` and all imports are updated in the same step.

## Naming and conventions
- Files and folders: `kebab-case`. Components: `PascalCase`. Hooks: `useThing` in `use-thing.ts`. Types: `PascalCase`. Constants: `SCREAMING_SNAKE_CASE`.
- File name matches its main export (`order-status-dialog.tsx` -> `OrderStatusDialog`).
- One export style: default exports for page and feature components, named exports for shared UI. Report every file changed.
- Role suffixes: `*-card`, `*-dialog`, `*-row`, `*-table`, `*-form`, `*-page`, `*-section`.
- Imports: `@/` aliases only (no `../../`, no bare `"cn"`). `cn` from `@/shared/lib/utils`. Order: react/next, third-party, `@/`, relative.
- Server components by default; `"use client"` only where hooks, state or events need it.
- Props: `type XProps`, destructured in the signature. No inline anonymous prop types on shared components.
- No component over ~150 lines; split by responsibility.
- Accessibility: `aria-label` on icon buttons, `aria-hidden` on decorative icons, focus-visible styles. Never remove existing a11y attributes.
- Conditional classes via `cn()`; no string concatenation.

## Data and API conventions
- Components never call `api` directly; all server calls go through a hook in `features/<f>/hooks`.
- One query-key factory per feature (e.g. `orderKeys.list(params)`). No inline key arrays. Mutations invalidate through the factory.
- API route handlers use the same order: auth, parse and validate (zod), query, map, respond.
- Error shape is `{ message: string }` with correct status codes. Use the shared `json` helper everywhere. Use `Prisma.PrismaClientKnownRequestError` for error codes.
- Shared `select` objects and mappers for repeated Prisma shapes (category, product card, etc.).
- One money formatter (`formatMoney`) and one date formatter. Convert `Decimal` to `number` in the API mapper, not in components.
- Labels, styles and status maps live in the feature `constants.ts`. No duplicate maps.

## Reusable components (extract only if used in 2+ places)
`PageHeader`, `Section` + `SectionHeading`, `StatBlock`, `HeroStat`, `StatusPanel` (empty/error/not-found), `EmptyState`, `ErrorState` with retry, `LoadingSkeleton` presets, `TableHeadLabel`, `TableEmptyRow`, `TablePagination`, `RowActionsMenu`, `IconBadge`, `StockBar` / `StockBadge` / `StockText`, `ProgressBar`, `QuantityStepper`, `ConfirmDialog`, `FormDialog`, `FormAlert`, `PasswordInput`, `MoneyText`, `DateText`, `Timeline`, `ProductGrid`.

Every new shared component has: typed props, sensible defaults, `className` pass-through merged with `cn`, and a one-line usage example in a comment.

## Agent rules
- Work in the repo directly. Edit files in place; do not print whole files in chat.
- Use `git mv` for every rename and move, including case-only renames.
- Never mix renames/moves with logic edits in the same commit (preserves `git blame`).
- After every step run `npx tsc --noEmit` and `npm run lint`. Fix all errors before continuing.
- Commit after each step with a conventional message (`refactor(scope): ...`).
- Never rename or move anything under `src/app` without listing the URL impact first.
- Do not touch `prisma/migrations` or `src/generated`.
- Do not run migrations or the seed. Do not touch real data.
- Stop and ask before any change that alters an API response shape, a route URL, or database behavior. If an API shape changes, update route and hook in the same step.
- Never invent a file, prop or export you have not read. Open it first.
- Do not remove features, change copy, or change visible UI except listed bug fixes.
- Be terse. No praise, no filler. End each step with: files changed, bugs fixed (separate list), anything unverified.

## Definition of done
- `tsc --noEmit` and lint pass after every step, no new warnings.
- No duplicate constants, formatters or status maps.
- Every UI pattern repeated in 2+ files uses a shared component.
- Naming, export style, folder structure and import paths are uniform.
- No boundary violations (`shared` -> `features`, storefront -> admin, exports from `layouts`).
- `MIGRATION.md` lists every rename and move as `old path -> new path`.

## Known issues to confirm and fix
- `cn` imported from `"cn"` in some files.
- `TYPE_LABELS` (stock history card) duplicates `STOCK_MOVEMENT_LABELS`.
- `FacebookIcon` exported from the store footer; `ADMIN_NAV_ITEMS` exported from the admin sidebar.
- Storefront imports `CategoryTabs` from `features/admin`.
- `fmt` vs `dateFormat` date formatters.
- API errors use the `{ message }` envelope; validation responses may include `fieldErrors`. Keep API failures user-safe and avoid exposing raw server diagnostics.
- `APP_CONFIG.name` vs `STORE_INFO.name`, and `MESSENGER_URL` vs `STORE_INFO.messengerUrl` duplicated.
- Many files use different export styles and relative imports.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
