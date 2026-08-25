# Orderly

Orderly is a multi-vendor commerce SaaS platform built for stores that source, stock, and ship physical goods. Sellers manage products, inventory, suppliers, purchase orders, and shipments from an admin dashboard; buyers browse per-store storefronts and check out with Paystack. The platform takes a commission on each order's net profit, calculated automatically after cost price and shipping are deducted.

## Monorepo layout

Managed with pnpm workspaces + Turborepo.

```
apps/
  admin/        Next.js dashboard for sellers — products, inventory, orders,
                 purchase orders, shipments, suppliers, reports, settings
  platform/     Next.js app for platform-level/operator concerns
  storefront/   Next.js public storefront + checkout + order tracking
packages/
  billing/      Paystack integration, webhook handling, commission math
  config/       Shared config
  database/     Supabase client/server helpers, DB types, tenant middleware
  ui/           Shared React UI components
  validators/   Zod schemas for stores, products, orders, suppliers, POs
supabase/       Supabase config, migrations, seed data (applied to a hosted project)
```

Money is stored as integer pesewas (GHS × 100) to avoid floating point issues.

## Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io/) (via `corepack enable`)
- [Supabase CLI](https://supabase.com/docs/guides/cli) v2.11x+
- A [Supabase](https://supabase.com/dashboard) account and project — this project uses **hosted Supabase**, not the local Docker stack

## Getting started

1. Install dependencies:

   ```bash
   corepack enable
   pnpm install
   ```

2. Create a Supabase project at [supabase.com/dashboard](https://supabase.com/dashboard) (or use an existing one dedicated to Orderly).

3. Log in and link the CLI to your project:

   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   ```

   The project ref is the id in your project's dashboard URL (`supabase.com/dashboard/project/<ref>`).

4. Push the schema to your hosted project:

   ```bash
   supabase db push
   ```

5. Load demo data (get your DB connection string from Project Settings → Database):

   ```bash
   psql "<your-db-connection-string>" -f supabase/seed.sql
   ```

6. Create a `.env.local` in each app you want to run (`apps/admin`, `apps/storefront`, `apps/platform`) with values from Project Settings → API:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
   SUPABASE_SERVICE_ROLE_KEY=<service_role/secret key>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   PAYSTACK_SECRET_KEY=<your Paystack test secret key>
   ```

7. Run an app in dev mode:

   ```bash
   pnpm --filter @orderly/storefront dev   # http://localhost:3000
   pnpm --filter @orderly/admin dev        # http://localhost:3001
   pnpm --filter @orderly/platform dev
   ```

   Or run everything via Turborepo:

   ```bash
   pnpm turbo dev
   ```

Use the Supabase dashboard's Table Editor / SQL Editor for the equivalent of local Studio.

## Scripts

- `pnpm turbo build` — build all apps/packages
- `pnpm turbo lint` — lint all apps/packages
- `supabase db push` — apply new migrations to the linked hosted project
- `supabase link --project-ref <ref>` — (re)link the CLI to a hosted project
