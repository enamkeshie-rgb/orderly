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
supabase/       Local Supabase config, migrations, seed data
```

Money is stored as integer pesewas (GHS × 100) to avoid floating point issues.

## Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io/) (via `corepack enable`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local Supabase)
- [Supabase CLI](https://supabase.com/docs/guides/cli) v2.11x+

## Getting started

1. Install dependencies:

   ```bash
   corepack enable
   pnpm install
   ```

2. Start the local Supabase stack (requires Docker running):

   ```bash
   supabase start
   ```

   This prints your local `API URL`, `anon key`, and `service_role key`.

3. Create a `.env.local` in each app you want to run (`apps/admin`, `apps/storefront`, `apps/platform`) with:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from `supabase start`>
   SUPABASE_SERVICE_ROLE_KEY=<service_role key from `supabase start`>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   PAYSTACK_SECRET_KEY=<your Paystack test secret key>
   ```

4. (Optional) Load demo data:

   ```bash
   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/seed.sql
   ```

5. Run an app in dev mode:

   ```bash
   pnpm --filter @orderly/storefront dev   # http://localhost:3000
   pnpm --filter @orderly/admin dev        # http://localhost:3001
   pnpm --filter @orderly/platform dev
   ```

   Or run everything via Turborepo:

   ```bash
   pnpm turbo dev
   ```

Supabase Studio is available at http://127.0.0.1:54323 once `supabase start` is running.

## Scripts

- `pnpm turbo build` — build all apps/packages
- `pnpm turbo lint` — lint all apps/packages
- `supabase stop` — stop the local Supabase stack
