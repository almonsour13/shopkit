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

Admin sign-in is available at `/login` and leads to a temporary protected page
at `/admin`. Configure `AUTH_SESSION_SECRET` with a random value of at least
32 characters in the environment before signing in. The auth context is
available to client components through `useAuth`.

Set `SITE_URL` to the canonical site origin in production so the robots file
and sitemap use the correct public URLs. Vercel deployments use `VERCEL_URL`
when `SITE_URL` is not set; local development defaults to `http://localhost:3000`.
