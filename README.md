# Ethan Fishing

The Ethan Fishing storefront is built with Next.js, React, TypeScript, and Prisma.
Its source is organized by product feature, with Next.js route entry points kept
in `src/app`.

## Project structure

```text
src/
├── app/                 # Next.js routes, layouts, API handlers, and global styles
├── features/
│   ├── auth/            # Sign-in UI and session handling
│   ├── admin/product/   # Admin product pages, hooks, and product forms
│   ├── catalog/         # Product and category pages, hooks, and API types
│   ├── home/            # Store homepage sections
│   └── order/           # Cart state, checkout, and order summary
├── layouts/
│   ├── admin/           # Admin shell and navigation
│   └── store/           # Store header and footer
├── generated/prisma/    # Generated Prisma Client (do not edit by hand)
└── shared/
    ├── components/      # Reusable UI primitives and application components
    ├── hooks/           # Generic React hooks
    ├── lib/             # Shared utilities and infrastructure
    └── types/           # Shared application types
```

Keep route files in `src/app` focused on routing and composition. Put feature
behavior and feature-specific UI in `src/features/<feature>`. Reusable code that
does not belong to one feature goes in `src/shared`.

## Local setup

### Requirements

- Node.js
- Corepack-enabled pnpm (the repository pins pnpm `10.26.0` in `package.json`)
- A PostgreSQL database for local development

### Configure and start

1. Install dependencies and create your local environment file:

   ```bash
   corepack enable
   pnpm install
   cp .env.example .env
   ```

2. Edit `.env`. Set `DATABASE_URL` to your PostgreSQL connection string,
   choose `ADMIN_USERNAME` and `ADMIN_PASSWORD` (at least 8 characters), and
   replace `AUTH_SESSION_SECRET` with a unique random value of at least 32
   characters. Set the `NEXT_PUBLIC_STORE_*` values for the shop using the
   examples in `.env.example`; `NEXT_PUBLIC_STORE_HOURS` is a JSON array ordered
   Sunday through Saturday, with `null` for closed days. These public values are
   exposed to visitors, so never put secrets in them. Keep `.env` private; it is
   ignored by Git. `SITE_URL` and `NEXT_PUBLIC_MESSENGER_PAGE` are optional for
   local development.

3. Generate the Prisma Client and apply the local development migrations:

   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

4. To create the admin account and sample catalog data, run `pnpm db:seed`
   against your local development database. The seed creates sample orders by
   default; set `SEED_ORDERS=0` in `.env` first if you do not want them.
   Seeding is optional if your database is already populated.

5. Start the app and open `http://localhost:3000`. Admin sign-in is at
   `/login`.

### Common commands

```bash
pnpm dev
pnpm lint
pnpm test:contract
pnpm build
pnpm db:studio
```

`pnpm db:reset` is destructive: it resets the database and reseeds it. Use it
only with a disposable local database. Keep `ALLOW_SEED_IN_PRODUCTION=false`;
never enable production seeding for routine setup.

The auth context is available to client components through `useAuth`. Set
`SITE_URL` to the canonical site origin in production so the robots file and
sitemap use the correct public URLs. Vercel deployments use `VERCEL_URL` when
`SITE_URL` is not set; local development defaults to `http://localhost:3000`.
For each shop deployment, set its `NEXT_PUBLIC_STORE_*` values in the Vercel
project environment before building. These public values are inlined at build
time, so reusing the codebase requires no shop-specific source edits.
