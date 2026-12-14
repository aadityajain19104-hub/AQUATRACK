# Runbook

Operational instructions for starting, stopping, and maintaining AquaTrack.

## Prerequisites

- Docker Desktop installed and running
- `.env` file created from `.env.example` with real values

---

## Starting the Stack

```bash
docker compose up --build
```

On startup, `backend/docker-entrypoint.sh` waits for PostgreSQL, runs `npx prisma db push`, seeds the admin user via `node src/seed.js`, and launches Express + Socket.io.

## Stopping the Stack

```bash
docker compose down
```

To also remove volumes (wipes the database and uploaded QR/invoice files):
```bash
docker compose down -v
```

## Restarting a Single Service

```bash
docker compose restart backend
docker compose restart frontend
```

## Running Schema Sync / Migrations Manually

```bash
docker compose exec backend npx prisma db push
```

## Seeding the Admin User

```bash
docker compose exec backend node src/seed.js
```

## Viewing Logs

```bash
docker compose logs -f backend
docker compose logs -f frontend
```

## Rotating Secrets

1. Update `JWT_SECRET` (or `ADMIN_PASSWORD`) in `.env`
2. Restart the affected service: `docker compose restart backend`
3. If rotating `JWT_SECRET`, all existing JWTs are immediately invalidated — users will need to log in again.

## Running Tests

```bash
# Full unit + PostgreSQL integration suite via Docker test profile
docker compose --profile test run --rm backend_test

# Standalone unit tests locally (no DB needed)
cd backend && npm run test:unit
```

## Uploaded Files Location

- QR PNGs: `/app/uploads/qr/` inside container (`backend/uploads/qr/` locally, ignored by Git)
- PDF invoices: `/app/uploads/invoices/` inside container (`backend/uploads/invoices/` locally, ignored by Git)

## Common Issues

- **Docker UAC error during install on Windows (`4294967291`):** Run `winget install --id Docker.DockerDesktop` in an interactive terminal and accept the administrator prompt.
- **Leaflet missing marker icons in Vite builds:** Handled by importing icon PNGs directly in `frontend/src/components/LeafletMap.jsx`.
