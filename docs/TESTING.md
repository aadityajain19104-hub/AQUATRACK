# Testing

## What is Tested

### Unit Tests (`npm run test:unit` — verified passing: 2 suites, 8/8 tests)

| Area | Test type | File | Status |
|---|---|---|---|
| `GET /api/ping` health & echo | Unit / Supertest | `backend/tests/unit/middleware.test.js` | Passed |
| Protected route with no JWT (`401`) | Unit / Supertest | `backend/tests/unit/middleware.test.js` | Passed |
| Admin route with `USER` JWT (`403`) | Unit / Supertest | `backend/tests/unit/middleware.test.js` | Passed |
| Unpaid user `POST /api/orders` (`403`) | Unit / Supertest | `backend/tests/unit/middleware.test.js` | Passed |
| Admin access allowed (`200`) | Unit / Supertest | `backend/tests/unit/middleware.test.js` | Passed |
| Order pricing by type | Unit | `backend/tests/unit/services.test.js` | Passed |
| Chat message templates | Unit | `backend/tests/unit/services.test.js` | Passed |
| PDFKit invoice generation (`%PDF-`) | Unit | `backend/tests/unit/services.test.js` | Passed |

### Integration Tests (`npm test` inside Docker against PostgreSQL test DB)

| Endpoint / Feature | Test type | File | Notes |
|---|---|---|---|
| `POST /api/auth/register` | Integration | `backend/tests/integration/auth.test.js` | Requires PostgreSQL |
| `POST /api/auth/login` | Integration | `backend/tests/integration/auth.test.js` | Requires PostgreSQL |
| Protected route with no JWT (`401`) | Integration | `backend/tests/integration/auth.test.js` | Requires PostgreSQL |
| Admin route with user JWT (`403`) | Integration | `backend/tests/integration/auth.test.js` | Requires PostgreSQL |
| `POST /api/deposit/pay` & balance | Integration | `backend/tests/integration/deposit.test.js` | Requires PostgreSQL |
| `POST /api/deposit/deduct` | Integration | `backend/tests/integration/deposit.test.js` | Requires PostgreSQL |
| Camper CRUD, assign, `409` guard, return | Integration | `backend/tests/integration/orders.test.js` | Requires PostgreSQL |
| `POST /api/orders` & `PATCH /api/orders/:id/status` + PDF | Integration | `backend/tests/integration/orders.test.js` | Requires PostgreSQL |

## What is NOT Tested Automatically and Why

| Feature | Why not tested |
|---|---|
| Frontend React components | Scope: backend API & transaction integrity is the primary test target |
| Socket.io real-time two-tab UI | Covered by manual two-tab verification in browser |
| Leaflet visual rendering | Verified via `vite build` + manual browser check |

## How to Run Tests

```bash
# Unit tests (no database required)
cd backend && npm run test:unit

# Full suite inside Docker (uses isolated postgres_test service)
docker compose --profile test run --rm backend_test
```

## Test Database

A separate `postgres_test` service (`aquatrack_test`) is configured under the `test` profile in `docker-compose.yml` so tests never pollute development data.
