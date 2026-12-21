
# ShopKit

**A modern, production-minded commerce foundation for fast storefronts and capable store operations.**

ShopKit brings the customer-facing shopping experience and the tools behind it into one cohesive application. Its feature-oriented architecture supports product discovery, order handling, inventory tracking, and day-to-day store management without turning the codebase into a maze.

> One codebase. A complete storefront-to-back-office workflow. A foundation built to grow.

## What powers ShopKit

- **Modern storefront** — responsive product browsing, category navigation, product details, and a streamlined order flow.
- **Store administration** — manage products, categories, orders, sales, and inventory from a dedicated admin workspace.
- **Inventory visibility** — track stock levels and movement history with auditable operations.
- **Order workflows** — handle online orders and walk-in sales with explicit status transitions.
- **Reliable data layer** — PostgreSQL and Prisma keep commerce records structured and consistent.
- **Feature-oriented architecture** — route handlers, business logic, reusable UI, and shared utilities have clear responsibilities.

## Technology

| Area | Technology |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Styling and UI | Tailwind CSS, Base UI, shadcn/ui |
| Data fetching | TanStack Query, Axios |
| Forms and validation | React Hook Form, Zod |
| Database | PostgreSQL, Prisma |
| Charts | Recharts |
| Package manager | pnpm |

## Project structure

```text
src/
├── app/                 # Routes, layouts, API handlers, and global styles
├── features/            # Feature-specific pages, components, hooks, and logic
│   ├── admin/            # Dashboard, catalog, orders, sales, and inventory
│   ├── auth/             # Sign-in, sessions, and account management
│   ├── catalog/          # Storefront product and category experience
│   ├── home/             # Store homepage sections
│   └── order/            # Cart, checkout, and order creation
├── layouts/              # Storefront and admin application shells
├── server/               # Server-only infrastructure and data access
├── shared/               # Reusable components, hooks, utilities, and types
└── config/               # Application and storefront configuration

prisma/
├── migrations/           # Database migration history
├── schema.prisma         # Database models and relations
└── seed.ts               # Optional development seed data
```

## Getting started

### Requirements

- Node.js 22 or later
- Corepack-enabled pnpm (the repository pins pnpm `10.26.0`)
- PostgreSQL

### 1. Install dependencies

```bash
corepack enable
pnpm install
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL connection string, admin credentials, session secret, and storage token.

At minimum, configure:

- `DATABASE_URL` — PostgreSQL connection string.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` — initial Super Admin account credentials.
- `AUTH_SESSION_SECRET` — unique random secret of at least 32 characters.
- `BLOB_READ_WRITE_TOKEN` — token used for image uploads.

Configure the `NEXT_PUBLIC_STORE_*` values for the storefront. These values are exposed to the browser; never put secrets in them. Keep your actual `.env` file private.

### 3. Prepare the database

Generate Prisma Client and apply the development migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

### 4. Seed development data (optional)

Create the separately managed Super Admin account, then seed the demo store:

```bash
pnpm db:setup-admin
pnpm db:seed
```

The seed creates three demo accounts in addition to the configured Super Admin:

| Username | Role | Sales access |
| --- | --- | --- |
| `demo.manager` | Manager | All sales |
| `demo.cashier` | Cashier | Only sales recorded by that cashier |
| `demo.stockkeeper` | Stock Keeper | No Sales permission; owns seeded product and stock activity |

Outside production, new demo accounts use `ShopKitDemo123!` unless `SEED_DEMO_PASSWORD` is set. Set that variable to a password of at least 12 characters to override it. Existing demo-account passwords and disabled states are preserved on subsequent seed runs. The Manager is assigned the seeded products, the Stock Keeper is assigned the stock-movement history, and POS sales are split between the Manager and Cashier. Online customer orders remain customer-created and are assigned to the Manager as reviewer when reviewed.

Orders are generated only when the orders table is empty. Use `pnpm db:seed:orders` to append more sample orders to an existing database; those new POS sales will also be assigned to the demo users. Earlier records are not reassigned, so a fresh database is the clearest way to inspect the ownership examples from scratch. Set `SEED_ORDERS=0` to skip sample orders.

Do not enable production seeding for routine deployments. Production demo seeding is disabled unless `ALLOW_DEMO_SEED=true` is explicitly set for an isolated demo database, and newly created demo users require `SEED_DEMO_PASSWORD`.

### 5. Start the application

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The admin sign-in page is available at `/login`.

## Useful commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Generate Prisma Client and build the application |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Generate route types and run TypeScript checks |
| `pnpm test:contract` | Run API and feature contract tests |
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:migrate` | Create and apply a development migration |
| `pnpm db:deploy` | Apply committed migrations |
| `pnpm db:studio` | Open Prisma Studio |

**Warning:** `pnpm db:reset` is destructive. It resets the configured database and reseeds it. Use it only with a disposable local database.

## Deployment notes

- Set production environment variables in your hosting provider before building.
- Set `SITE_URL` to the canonical public origin.
- Configure the `NEXT_PUBLIC_STORE_*` values for the shop before building; public environment values are inlined into the client bundle.
- Keep database credentials, session secrets, and storage tokens out of source control.
- Use `pnpm db:deploy` to apply committed migrations in production.

## Development principles

ShopKit is organized around feature ownership: route files stay focused on routing, feature behavior stays within its owning feature, and genuinely reusable code lives in `shared`. Keep changes small, typed, testable, and consistent with the existing conventions.

---

Built to be a dependable starting point for a real-world commerce experience.
