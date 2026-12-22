# ShopKit

**A feature-oriented storefront and store-management application built with Next.js, PostgreSQL, and Prisma.**

ShopKit provides a public product catalog and an admin workspace for managing the day-to-day operations of a small shop. The project brings product and variant management, inventory, order processing, point of sale, reporting, and access control into one application.

The public storefront lets customers discover products, view product details, choose available variants, and submit an order. Orders can be reviewed and managed from the admin workspace. The application is designed around a Messenger-based order handoff rather than an integrated online payment flow.

## Features

### Storefront

- Responsive product catalog with category navigation.
- Product detail pages with product images and variant selection.
- Product availability based on active products and variants.
- Customer order flow that prepares an order for the configured Messenger page.
- Store information configurable through public environment variables.

### Admin workspace

- **Dashboard** — operational and sales overview.
- **Products** — create and manage products, images, publication status, and variants.
- **Categories** — organize the product catalog.
- **Inventory** — monitor stock levels and review stock movement history.
- **Orders** — review and manage online orders and their status transitions.
- **Point of sale** — record walk-in sales.
- **Sales** — review sales activity.
- **Reports** — review store performance and sales reports.
- **Users and roles** — manage admin accounts and role-based permissions.
- **Audit log** — review recorded administrative actions.
- **Account** — manage the signed-in administrator's account.

### Product and inventory model

Every product has at least one variant. A product without customer-selectable options uses a single default variant. SKU, selling price, cost price, stock quantity, and low-stock threshold are stored on the variant so each option can be managed independently.

Inventory changes are recorded as stock movements. Orders retain item and price snapshots so historical order records remain meaningful if product information changes later.

### Order lifecycle

Orders support the following statuses:

- `PENDING` — waiting for admin review.
- `APPROVED` — accepted by the shop.
- `REJECTED` — declined by the shop.
- `COMPLETED` — handed over or delivered.
- `CANCELLED` — cancelled before approval.
- `VOIDED` — a previously approved or completed order has been reversed.

Orders also distinguish between online and walk-in sources.

## Technology stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Components | Base UI and shadcn/ui |
| Icons | Lucide React |
| Client data | TanStack Query 5, Axios |
| Forms and validation | React Hook Form, Zod |
| Database | PostgreSQL 17 |
| ORM | Prisma 7 with PostgreSQL adapter |
| Charts | Recharts |
| Authentication | Application-managed sessions with signed tokens |
| Password hashing | bcryptjs |
| Image storage | Vercel Blob |
| Tests | Vitest |
| Package manager | pnpm 10.26 |

## Project structure

The application uses a feature-oriented structure. Route files compose pages and API endpoints; feature modules own their UI and domain behavior; shared code is reserved for genuinely reusable functionality.

```text
.
├── .github/
│   └── workflows/             # CI, production migrations, admin setup
├── prisma/
│   ├── migrations/            # Versioned database migrations
│   ├── schema.prisma          # PostgreSQL data model
│   ├── seed.ts                # Development/demo data seeder
│   └── setup-admin.ts         # Initial admin and RBAC setup
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (store)/           # Public storefront routes
│   │   ├── admin/              # Admin route group and layout
│   │   └── api/                # Route handlers
│   ├── config/                 # Store, site URL, and route configuration
│   ├── features/
│   │   ├── admin/
│   │   │   ├── account/
│   │   │   ├── audit-log/
│   │   │   ├── category/
│   │   │   ├── dashboard/
│   │   │   ├── inventory/
│   │   │   ├── orders/
│   │   │   ├── pos/
│   │   │   ├── product/
│   │   │   ├── reports/
│   │   │   ├── roles/
│   │   │   ├── sales/
│   │   │   └── users/
│   │   ├── auth/               # Sign-in, session, and auth behavior
│   │   ├── catalog/            # Public product and category experience
│   │   ├── home/               # Storefront homepage
│   │   └── order/              # Cart and order creation
│   ├── layouts/
│   │   ├── admin/              # Admin application shell
│   │   └── store/              # Storefront application shell
│   ├── server/
│   │   └── infrastructure/    # Prisma, HTTP, logging, and storage adapters
│   └── shared/
│       ├── components/         # Reusable UI components
│       ├── hooks/              # Shared React hooks
│       ├── lib/                # Shared utilities and permissions
│       └── types/              # Shared TypeScript types
├── tests/
│   ├── api/
│   ├── features/
│   ├── server/
│   └── shared/
├── docker-compose.yaml
├── prisma7.config.ts
└── package.json
```

## Getting started

### Prerequisites

- Node.js 22 or later.
- pnpm 10.26.0 (the version is pinned in `package.json`).
- Docker Desktop with Docker Compose, or a PostgreSQL 17 database.

### 1. Clone and install

```bash
git clone https://github.com/almonsour13/shopkit.git
cd shopkit

corepack enable
pnpm install
```

### 2. Start the local database

The included Compose file starts PostgreSQL 17 and exposes it on host port `5434`.

```bash
docker compose up -d
```

Check that the database is healthy:

```bash
docker compose ps
```

The Compose file's local development credentials are:

| Setting | Value |
| --- | --- |
| Database | `shopkit` |
| Username | `shopkit_user` |
| Password | `shopkit_password` |
| Host port | `5434` |

These credentials are for local development only. Do not reuse them in a deployed environment.

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Set `DATABASE_URL` to the local Compose database:

```env
DATABASE_URL="postgresql://shopkit_user:shopkit_password@127.0.0.1:5434/shopkit"
```

Review the remaining values in `.env.example` and replace the sample values as needed.

#### Environment variable reference

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma and the server. |
| `ADMIN_NAME` | Display name for the initial administrator. |
| `ADMIN_USERNAME` | Username for initial administrator setup. |
| `ADMIN_PASSWORD` | Initial administrator password; at least 8 characters. |
| `ADMIN_RESET_PASSWORD` | Set to `true` only when intentionally resetting an existing setup account's password. |
| `AUTH_SESSION_SECRET` | Unique signing secret for application sessions. Use a random value of at least 32 characters. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token used for image uploads. |
| `SITE_URL` | Canonical site origin, such as `http://localhost:3000`. |
| `NEXT_PUBLIC_STORE_NAME` | Public store name. |
| `NEXT_PUBLIC_STORE_DESCRIPTION` | Public store description. |
| `NEXT_PUBLIC_STORE_FACEBOOK_URL` | Store Facebook page URL. |
| `NEXT_PUBLIC_STORE_PHONE` | Public store phone number. |
| `NEXT_PUBLIC_STORE_ADDRESS_LINE1`, `NEXT_PUBLIC_STORE_ADDRESS_LINE2` | Public store address. |
| `NEXT_PUBLIC_STORE_MAP_URL`, `NEXT_PUBLIC_STORE_MAP_EMBED_URL` | Store map links. |
| `NEXT_PUBLIC_STORE_TIME_ZONE` | Store time zone. |
| `NEXT_PUBLIC_STORE_HOURS` | Store opening hours as JSON. |
| `NEXT_PUBLIC_MESSENGER_PAGE` | Messenger page destination used by the storefront order flow. |
| `LOG_LEVEL` | Optional server log level: `debug`, `info`, `warn`, `error`, or `silent`. |
| `SEED_CATEGORIES` | Number of sample categories generated by the development seed. |
| `SEED_PRODUCTS_PER_CATEGORY` | Sample products generated per category. |
| `SEED_ORDERS` | Number of sample orders; set to `0` to skip sample orders. |
| `SEED_FAKER_SEED` | Faker seed for repeatable sample data. |

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and must never contain secrets. Keep `.env` out of version control.

### 4. Generate Prisma Client and apply migrations

```bash
pnpm db:generate
pnpm db:migrate
```

The migration command creates and applies a development migration when the schema changes. Use the committed migration workflow for deployed databases; do not use `migrate dev` against production.

### 5. Create the initial administrator

```bash
pnpm db:setup-admin
```

This command initializes the permission catalog and system roles, then creates or updates the configured administrator account as a Super Admin. Existing passwords are preserved unless `ADMIN_RESET_PASSWORD=true` is explicitly set.

The demo seed expects an existing active admin account because generated inventory movements and sample orders are attributed to an administrator.

### 6. (Optional) Add development sample data

```bash
pnpm db:seed
```

The seed generates sample categories, products, variants, product images, stock movements, and orders. It uses deterministic Faker data and is intended for development/demo data, not normal production initialization.

The seed script explicitly refuses to run when `NODE_ENV=production`. It can also modify inventory and create fake orders, so do not point it at a database containing real shop activity.

### 7. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The admin sign-in page is available at `/login`.

## Database and seed workflows

ShopKit separates schema changes from account initialization and generated sample data.

| Task | Command | Notes |
| --- | --- | --- |
| Generate Prisma Client | `pnpm db:generate` | Regenerates the client from the current schema. |
| Create/apply local migration | `pnpm db:migrate` | Development only. |
| Apply committed migrations | `pnpm db:deploy` | Use for staging and production. |
| Initialize admin and RBAC | `pnpm db:setup-admin` | Uses the configured admin environment variables. |
| Add sample data | `pnpm db:seed` | Development/demo only; requires an active admin. |
| Append sample orders | `pnpm db:seed:orders` | Uses the seed's `--add-orders` mode. |
| Reset generated seed products | `pnpm db:seed:reset` | Destructive to seeded product data; inspect the seed behavior before use. |
| Reset the entire database | `pnpm db:reset` | Destructive: drops/recreates the schema, initializes the admin, and runs the demo seed. Local disposable databases only. |

**Never run `pnpm db:reset` against staging or production.** Do not run the Faker demo seed against a live store database.

### When adding or changing a Prisma model

1. Update `prisma/schema.prisma`.
2. Create and apply a local migration with `pnpm db:migrate`.
3. Update seed data only if the new model requires initial or sample records.
4. Commit the migration with the code change.
5. Apply the committed migration to deployed databases with `pnpm db:deploy`.

You do not need to reset the database or rerun all demo seeds just because a model was added.

## Production deployment

ShopKit is configured for deployment on Vercel with PostgreSQL.

1. Provision a PostgreSQL database and configure its production connection string as `DATABASE_URL`.
2. Configure production secrets and storage credentials in the hosting environment. Set `AUTH_SESSION_SECRET` and `BLOB_READ_WRITE_TOKEN`; configure the public `NEXT_PUBLIC_STORE_*` and Messenger settings for the store.
3. Apply committed database migrations with `pnpm db:deploy` before deploying code that depends on the new schema.
4. Initialize the first administrator with the dedicated **Setup Production Admin** GitHub Actions workflow, or run `pnpm db:setup-admin` in a controlled environment with the production variables.
5. Deploy the application.

The repository includes GitHub Actions workflows for CI, production migrations, and production admin setup. The admin setup workflow is manually triggered and uses GitHub environment secrets. GitHub Actions secrets and Vercel environment variables are separate; configure each in the environment that runs the command or application.

Production initialization should create required application access data and an administrator. It should not populate the database with generated sample orders or inventory activity.

## Useful commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server. |
| `pnpm build` | Generate Prisma Client and build the application. |
| `pnpm start` | Start the production server. |
| `pnpm lint` | Run ESLint. |
| `pnpm typecheck` | Generate Next.js route types and run TypeScript checks. |
| `pnpm test:contract` | Run the Vitest contract test suite. |
| `pnpm db:generate` | Generate Prisma Client. |
| `pnpm db:migrate` | Create and apply a local development migration. |
| `pnpm db:deploy` | Apply committed migrations. |
| `pnpm db:studio` | Open Prisma Studio. |
| `pnpm db:setup-admin` | Initialize system roles, permissions, and the administrator. |
| `pnpm db:seed` | Generate development/demo records. |

## Continuous integration

The CI workflow runs on pushes to `master` and `main`, and on pull requests. It installs dependencies with the lockfile, generates Prisma Client, then runs:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test:contract`

## Development conventions

- Keep route handlers focused on HTTP concerns; place feature behavior in the owning feature module.
- Keep server-only infrastructure in `src/server/infrastructure`.
- Put cross-feature reusable code in `src/shared`.
- Keep database schema changes and their migrations in the same change.
- Use the existing permission catalog for admin authorization and keep access checks server-side.
- Preserve inventory movement and order history rather than silently rewriting historical records.
- Add or update tests when changing business rules, API contracts, or shared utilities.

---

ShopKit is a commerce application foundation intended to be understandable, maintainable, and extensible as store requirements grow.
