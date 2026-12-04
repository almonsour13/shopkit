# Ethan Fishing

The Ethan Fishing storefront is built with Next.js, React, TypeScript, and Prisma.
Its source is organized by product feature, with Next.js route entry points kept
in `src/app`.

## Project structure

```text
src/
├── app/                 # Next.js routes, layouts, API handlers, and global styles
├── features/
│   ├── auth/            # Sign-in UI, authentication context, and token handling
│   ├── catalog/         # Product and category pages, hooks, and API types
│   ├── orders/          # Order state, checkout, and order summary
│   └── storefront/      # Home page, store layout, and landing sections
├── generated/prisma/    # Generated Prisma Client (do not edit by hand)
└── shared/
    ├── components/      # Reusable UI primitives and application components
    ├── hooks/           # Generic React hooks
    └── lib/             # Shared utilities and infrastructure
```

Keep route files in `src/app` focused on routing and composition. Put feature
behavior and feature-specific UI in `src/features/<feature>`. Reusable code that
does not belong to one feature goes in `src/shared`.

## Development

Use the package manager declared in `package.json`:

```bash
pnpm install
pnpm dev
```

Common project commands:

```bash
pnpm lint
pnpm build
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```
