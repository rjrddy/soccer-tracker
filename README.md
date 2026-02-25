# Soccer Live

Real-time soccer event and analytics platform. Simulated or real event feeds are ingested, stored in Postgres, cached in Redis for live state, and exposed via REST + WebSockets to a React dashboard.

## Getting started

1. Install pnpm (v9 or later).
2. Copy environment file:

   ```bash
   cp .env.example .env
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Start core infrastructure (Postgres + Redis):

   ```bash
   docker compose up -d postgres redis
   ```

5. Run all TypeScript services in dev mode:

   ```bash
   pnpm dev
   ```

Further architecture, API contracts, and runbooks live in the `docs/` directory.
