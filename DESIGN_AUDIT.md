# Design system audit

**Status:** Scoped token cleanup applied. The storefront hero uses the semantic responsive `text-display` token; the extra 15px button label was normalized to `text-base`, and its 18px icon size to the nearest standard spacing utility, `size-4`. Inventory counts below are the original baseline and should not be treated as a current source scan.

## Scope and method

Scanned 293 source files under `src/` (`.ts`, `.tsx`, `.css`) for literal Tailwind utility classes and inspected the two source stylesheets for raw dimensional declarations. Counts below are utility occurrences; responsive/state variants are grouped by their underlying utility. This is a baseline inventory, not a migration. Dynamically constructed class names cannot be fully enumerated by a static scan.

The project uses Tailwind v4 and shadcn `base-nova`; global tokens live in `src/app/globals.css`. Font declarations in `src/app/layout.tsx` use Barlow and Geist Mono. Existing radius base is `0.425rem`, with derived `--radius-*` values in `@theme`.

## Typography

| Utility | Uses | Assessment |
|---|---:|---|
| `text-sm` | 113 | In scale |
| `text-xs` | 98 | In scale |
| `text-base` | 23 | In scale |
| `text-3xl` | 16 | In scale |
| `text-lg` | 15 | In scale |
| `text-xl` | 6 | **Outlier** |
| `text-2xl` | 14 | In scale |
| `text-4xl` | 4 | Role-dependent: in scale only for responsive page titles |
| `text-[11px]` | 3 | **Outlier** |
| `text-[0.8rem]` | 1 | **Outlier** |
| `text-5xl` | 1 | **Outlier** |
| `text-6xl` | 1 | **Outlier** |

Font-size total: 295 uses, 12 distinct values. Notable outlier locations: `src/features/home/components/hero.tsx`, `src/layouts/admin/admin-sidebar.tsx`, `src/layouts/store/store-header.tsx`, `src/features/order/components/order-sheet.tsx`, `src/features/admin/orders/components/order-status-dialog.tsx`, `src/features/order/components/checkout-dialog.tsx`, and `src/shared/components/ui/button.tsx`.

## Padding

All distinct padding utilities and occurrence counts:

`px-4` 25; `py-1` 19; **`p-0` 18**; `p-4` 17; **`px-2.5` 15**; `px-2` 12; `py-2` 11; `px-1.5` 10; **`pb-0` 10**; **`py-0.5` 9**; `py-16` 8; `px-3` 8; `py-3` 8; `p-2` 7; `p-6` 7; `pl-1.5` 6; `p-1` 5; **`pl-7` 5**; `p-3` 5; **`py-2.5` 5**; `px-6` 5; `py-12` 4; **`p-px` 3**; `pr-8` 3; `pr-2` 3; `pr-1.5` 3; **`pt-0` 3**; `py-8` 3; **`py-14` 2**; `p-10` 2; **`pl-2.5` 2**; `pl-2` 2; `py-1.5` 2; `pt-1` 2; `pb-1` 2; `pt-6` 2; `p-8` 2; **`py-24` 2**; `py-5` 1; `px-1` 1; `py-4` 1; `pt-2` 1; **`py-0` 1**; `pt-16` 1; **`pt-24` 1**; **`pr-2.5` 1**; `pb-3` 1; `pt-3` 1; **`p-[3px]` 1**; `pr-1` 1; `pl-1` 1; **`py-8a` 1**; `pb-6` 1; `pt-4` 1; `pb-5` 1; `p-5` 1; `pb-16` 1; **`pr-11` 1**; **`pr-14` 1**; `pb-[env(safe-area-inset-bottom)]` 1; `py-6` 1; **`py-20` 1**; `px-8` 1; **`px-0` 1; `pr-5` 1.

Padding total: 284 uses, 65 distinct values. Outliers are bolded; `pb-[env(safe-area-inset-bottom)]` is the documented safe-area exception. Zero-value padding resets are present 33 times (`p-0`, `pb-0`, `pt-0`, `py-0`, `px-0`) and are outside the provided positive spacing scale. `py-8a` is a custom/unrecognized scale value to verify before migration. The `2.5` family appears 23 times; `0.5` padding appears 9 times.

## Other spacing (margin, gap, space)

All distinct utilities and counts:

`gap-2` 83; `gap-4` 62; `gap-3` 57; `gap-1` 23; `space-y-1` 23; `gap-1.5` 21; `space-y-2` 13; **`space-y-0.5` 10**; `space-y-3` 8; `space-y-1.5` 8; `gap-6` 7; `space-y-4` 7; **`gap-2.5` 6**; `mx-auto` 6; **`gap-0` 6**; `gap-5` 6; `gap-8` 6; **`mt-0.5` 5**; **`gap-0.5` 5**; `space-y-6` 5; `gap-x-4` 4; `space-y-5` 4; `ml-1.5` 4; `gap-12` 3; `ml-auto` 3; `gap-y-8` 3; `ml-4` 3; `mb-2` 3; `gap-y-2` 3; `gap-10` 2; `mt-1` 2; `mx-2` 2; `-mx-1` 2; `my-1` 2; `-mx-4` 2; `-mb-4` 2; `mt-auto` 2; `-mt-1` 2; `gap-x-6` 2; `space-y-8` 2; `mt-2` 2; **`ml-0` 2**; `-ml-2` 1; `mt-4` 1; **`my-0.5` 1**; **`mx-px` 1**; **`my-px` 1**; `mb-1.5` 1; **`mt-0` 1**; `-my-2` 1; `-mb-2` 1; `gap-x-3` 1; `-mr-2` 1; `gap-y-5` 1; `gap-16` 1; `mr-4` 1; **`mr-0` 1**; `-mx-2` 1.

Spacing total: 439 uses, 58 distinct values. Outliers are bolded; `auto` alignment utilities are semantic layout values rather than spacing steps. The `0`/`0.5`/`2.5`/`px` values are off-scale. Existing `space-y-*` usage is present (58 occurrences).

**Compatibility note:** the supplied scale recommends `space-y-*` for stacked sections, while the shadcn guidance for this project says not to use `space-y-*` and to use `flex flex-col gap-*` instead. Please confirm which rule should govern before the migration; the shadcn rule is the safer implementation default.

## Border radius

| Utility | Uses | Assessment |
|---|---:|---|
| `rounded-md` | 55 | In scale |
| `rounded-full` | 48 | In scale |
| `rounded-lg` | 29 | In scale |
| `rounded-xl` | 10 | In scale |
| `rounded-[inherit]` | 3 | **Outlier / inherited radius** |
| `rounded-[min(var(--radius-md),10px)]` | 3 | **Outlier / custom radius** |
| `rounded-none` | 3 | **Outlier / zero radius** |
| `rounded-sm` | 2 | **Outlier** |
| `rounded-[min(var(--radius-md),12px)]` | 2 | **Outlier / custom radius** |
| `rounded-[2px]` | 2 | **Outlier / custom radius** |
| `rounded-b-xl` | 2 | In-scale radius, directional |
| `rounded-t-xl` | 2 | In-scale radius, directional |
| `rounded-tl-xl` | 1 | In-scale radius, directional |
| `rounded-tr-none` | 1 | **Outlier / zero radius** |
| `rounded-t-2xl` | 1 | In-scale radius, directional |
| `rounded-2xl` | 1 | In scale |

Radius total: 165 uses, 16 distinct utilities. `src/shared/components/ui/button.tsx` and `src/shared/components/ui/chart.tsx` contain several custom radius values.

## Heights and equal width/height (`size-*`)

All distinct utilities and counts:

`size-4` 71; `h-full` 29; `size-5` 18; `size-6` 12; `h-12` 9; `h-11` 9; `size-8` 8; `h-10` 8; **`size-3.5` 7**; `size-12` 7; **`h-5` 6**; **`size-3` 6**; `h-8` 6; `min-h-0` 6; `h-16` 5; `size-10` 5; **`h-2.5` 5**; `size-16` 5; **`h-4` 5**; `size-14` 5; **`h-6` 4**; `h-auto` 4; `h-1.5` 4; `size-full` 3; `h-px` 3; **`h-7` 3**; `h-2` 3; **`min-h-56` 3**; **`size-2` 3**; **`h-24` 3**; `size-11` 3; **`h-3` 3**; `min-h-full` 2; `min-h-[60vh]` 2; **`min-h-8` 2**; **`h-0.5` 2**; `h-svh` 2; **`h-[1.2rem]` 2**; **`h-9` 2**; `size-9` 2; `min-h-screen` 2; `min-h-dvh` 2; **`h-56` 2**; **`h-40` 2**; **`size-1.5` 2**; **`min-h-80` 2**; `h-20` 1; **`h-[18.4px]` 1**; **`h-[14px]` 1**; **`size-7` 1**; `h-fit` 1; `h-[calc(100%-1px)]` 1; **`min-h-16` 1**; **`min-h-64` 1**; **`min-h-5` 1**; **`min-h-28` 1**; **`max-h-60` 1**; **`h-80` 1**; **`h-32` 1**; **`h-28` 1**; **`h-44` 1**; **`max-h-72` 1**; **`min-h-11` 1**; `h-[90dvh]` 1; **`h-1` 1**; **`h-18` 1**.

Height/size total: 319 uses, 66 distinct utilities. Unbolded fixed dimensions match the supplied component table (including icon, button/input, header, avatar and thumbnail sizes). Bolded fixed dimensions are outside that table and need normalization or an explicit exception. Fluid/structural bounds (`full`, `auto`, `fit`, `screen`, `svh`, `dvh`, `calc()`, and viewport-based values) are listed for visibility; their layout role should be preserved rather than replaced mechanically. Important examples include `src/shared/components/ui/button.tsx`, `src/features/home/components/categories.tsx` (`h-18`), `src/features/home/components/hero.tsx`, and empty/loading states using `min-h-56`.

## Maximum widths

| Utility | Uses | Assessment |
|---|---:|---|
| `max-w-md` | 8 | In scale |
| `max-w-sm` | 6 | **Outlier** |
| `max-w-prose` | 2 | In scale |
| `max-w-xs` | 2 | **Outlier** |
| `max-w-7xl` | 1 | In scale |
| `max-w-[calc(100%-2rem)]` | 1 | **Outlier / arbitrary** |
| `max-w-2xl` | 1 | **Outlier** |
| `max-w-32` | 1 | **Outlier** |
| `max-w-xl` | 1 | In scale for review dialogs |

Max-width total: 23 uses, 9 distinct values. Notable outlier use includes the dialog component's arbitrary viewport calculation and a footer/content block using `max-w-sm`.

## Raw CSS dimensions

- `src/app/globals.css`: `--radius: 0.425rem`; radius theme values derive from this base through multipliers `0.6`, `0.8`, `1`, `1.4`, `1.8`, `2.2`, and `2.6`.
- `src/app/style.css`: `--scroll-fade-size: 2rem` appears twice; this is a visual mask inset, not component spacing.
- The same stylesheet's wiggle keyframes use `translateX(±1px)`; this is motion geometry, not layout spacing.
- No raw CSS declarations for `font-size`, margin, padding, `border-radius`, height, or `max-width` were found in `src/` beyond the listed custom properties.

## Approved migration policy

- Keep typography, spacing, radii, and fixed control dimensions within the accepted token scales. Default typography weights are 400, 500, and 600; 700 is reserved for the storefront hero.
- Use `flex flex-col gap-*` for vertical stacks. The project shadcn rule takes precedence over the earlier `space-y-*` suggestion.
- Keep zero/reset utilities only when they cancel a shared component default or preserve a joined/flush layout. Document each retained use by component and remove redundant resets.
- Preserve semantic layout constraints such as fluid widths, aspect ratios, viewport minimum heights, and responsive positioning when they are required for behavior. Record intentional structural exceptions separately from spacing or sizing outliers.
- Replace arbitrary utility dimensions with the nearest approved scale value unless that would break the component contract; document any necessary exception.

## Reset exceptions

This list is maintained during migration and will be reconciled against the final source scan:

- `Card` conditionals use `pb-0` when a footer follows and `pt-0` before a full-bleed image to cancel the root card inset.
- Full-bleed card content uses `p-0` or `gap-0` only when clearing `Card`/`CardContent` defaults for edge-to-edge tables, images, or detail panels.
- Search controls use `py-0` on the shared `Card` shell and `p-0` on the nested `Input` to fit the control into the compact shell.
- `button-group` edge-corner resets remove the interior rounding between adjacent controls.
- The `tabs` line variant uses `rounded-none` to cancel the segmented-list radius.
- Section-level zero padding is retained only where a section intentionally extends its child content to the container edge.

Redundant resets on components without a matching default are removed rather than listed as exceptions. The exception list will name concrete files and class roles in the final audit.
