## Architecture

This project implements a real-time soccer event and analytics platform.

- **Simulator** publishes match events to Redis Streams.
- **Ingestor** validates events, persists them to Postgres, and updates Redis live state.
- **Analytics** services compute derived metrics (xG, rolling stats) and store them in Postgres + Redis.
- **Gateway** exposes WebSocket channels for live match updates.
- **API** exposes REST endpoints for historical queries and dashboards.
- **Dashboard** is a React app that consumes REST + WebSocket APIs.
