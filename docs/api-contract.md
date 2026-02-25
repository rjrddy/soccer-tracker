## API Contract (High Level)

- `GET /health` – service liveness.
- `GET /matches` – list matches.
- `GET /matches/:matchId` – match summary.
- `GET /matches/:matchId/events` – event slice (by seq, type).
- `GET /matches/:matchId/analytics/live` – live metrics (Redis-backed).
- `GET /matches/:matchId/analytics/history` – historical analytics (Postgres-backed).
- `GET /players/:playerId` – player profile + metrics.
