# Hurgelt Backend

Express + Prisma backend for multi-tenant delivery operations with PostgreSQL, Redis, PostGIS, and Docker.

## Stack

- Node.js + TypeScript + Express
- Prisma ORM
- PostgreSQL with PostGIS
- Redis
- Docker Compose

## Quick Start

1. Copy `.env.example` to `.env`
2. Start infra with `docker compose up -d postgres redis`
3. Push the schema with `npm run prisma:push`
4. Generate the client with `npm run prisma:generate`
5. Seed an admin user with `npm run seed`
6. Start the API with `npm run dev`

You can also run everything with `docker compose up --build`.

## Observability

An overview of logging, metrics, and monitoring is available in [docs/logging-metrics-monitoring.md](./docs/logging-metrics-monitoring.md).

The backend now exposes:

- `GET /health` for a lightweight liveness check
- `GET /health/detailed` for database, Redis, and runtime health details
- `GET /metrics` for Prometheus-style metrics output

Structured JSON logs are written to stdout/stderr and include request id, tenant, user, route, latency, startup, shutdown, Redis, Socket.IO, and error events.

### Prometheus + Grafana

The Docker Compose stack includes an optional `monitoring` profile with:

- Prometheus on `${PROMETHEUS_PORT:-9090}`
- Alertmanager on `${ALERTMANAGER_PORT:-9093}`
- Grafana on `${GRAFANA_PORT:-3001}`

Start the full stack with:

```bash
npm run docker:up:monitoring
```

This monitoring stack scrapes the backend from `host.docker.internal:4000`, so it works when your API is running locally with `npm run dev` or when it is published on host port `4000` from Docker.

Default Grafana credentials come from `.env` or fallback to:

- username: `admin`
- password: `admin`

Provisioned files:

- Prometheus config: `docker/monitoring/prometheus/prometheus.yml`
- Prometheus alert rules: `docker/monitoring/prometheus/alerts.yml`
- Alertmanager config: `docker/monitoring/alertmanager/alertmanager.yml`
- Grafana dashboard: `docker/monitoring/grafana/dashboards/hurgelt-observability.json`

The default Alertmanager receiver is intentionally empty. Add email, Slack, or webhook receivers in `docker/monitoring/alertmanager/alertmanager.yml` before using it in production.

## Kubernetes

Kubernetes manifests are available in [k8s/README.md](./k8s/README.md).
