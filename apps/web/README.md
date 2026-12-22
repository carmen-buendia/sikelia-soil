# SikeliaSoil Web

Next.js App Router application for the SikeliaSoil monitoring and decision-support platform.

## Architecture

- `app/`: route entry points, layouts, Server Actions, and API routes.
- `components/features/`: UI and domain logic grouped by feature.
- `components/layout/`: application navigation and shared shell.
- `contexts/` and `hooks/`: client state and data access.
- `config/`: application-wide visual configuration.
- `types/`: shared web types grouped by domain.
- `lib/`: server integrations, authentication, caching, and map helpers.
- `data/`: web-specific static data and local assets.

Shared domain types, locale content, and defaults belong in `packages/core`.
Database schema and queries belong in `packages/db`; reusable UI belongs in
`packages/ui`; shared pure utilities belong in `packages/utils`.

## Development

From the monorepo root:

```bash
pnpm --filter sikelia-soil-web dev
pnpm --filter sikelia-soil-web lint
pnpm --filter sikelia-soil-web type-check
pnpm --filter sikelia-soil-web test
pnpm --filter sikelia-soil-web build
```

The app runs at `http://localhost:3000`.

## Environment

Create `apps/web/.env.local` and configure the database URL, optional database
token, and `AUTH_SECRET` (at least 32 characters). Configure shared rate-limit
credentials (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, or
`KV_REST_API_URL` and `KV_REST_API_TOKEN`) in production; login attempts fail
closed if the shared store is unavailable. Add Copernicus credentials when
that integration is enabled. Keep secrets out of source control.
