## Runbook

- **Local dev (services)**: `pnpm dev`
- **Infra (Postgres + Redis)**: `docker compose up -d postgres redis`
- **Health checks**: call `GET /health` on the API and other services.
- **Logs**: each service logs to stdout in structured JSON (pino).
