# Contributing

> This is a solo portfolio project. This file documents conventions so the project is consistent and easy to maintain.

## Local Setup

See [RUNBOOK.md](RUNBOOK.md) — the full stack runs in Docker with a single command (`docker compose up --build`).

## Branch Naming

```text
feature/phase-1-1-auth
fix/leaflet-hot-reload
chore/update-readme
```

Format: `type/short-description`  
Types: `feature`, `fix`, `chore`, `docs`, `test`

## Commit Messages

```text
feat: add JWT auth middleware
fix: resolve Leaflet map container error on hot reload
docs: fill in Phase 1.1 ADRs in DECISIONS.md
test: add Supertest coverage for order creation
```

Format: `type: short description in present tense`

## How to Run Tests

```bash
# Unit tests (no DB required)
cd backend && npm run test:unit

# Full unit + integration suite in Docker
docker compose --profile test run --rm backend_test
```

All tests must pass before merging to `main`.

## How to Add a New Order Type

1. Add the new type to the `OrderType` enum in `backend/prisma/schema.prisma`
2. Update pricing in `backend/src/services/order.service.js` (`VALID_TYPES` and `getOrderPrice`)
3. Add the quick-action option in `frontend/src/utils/config.js` (`ORDER_OPTIONS`)
4. Add any custom status message formatting in `backend/src/services/chat.service.js`
5. Add a test in `backend/tests/integration/orders.test.js`
6. Update `docs/CHANGELOG.md`

## AI Usage

All meaningful AI interactions are logged in [AI_BUILD_LOG.md](AI_BUILD_LOG.md).
