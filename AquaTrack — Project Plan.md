# AquaTrack — Project Plan

> A guided water camper delivery and tracking app that replaces phone calls with a structured digital order flow for a village-scale delivery service.

## Overview

AquaTrack replaces phone-call-based water camper ordering with a simple two-role web app. Users request a camper exchange through a guided chat-style interface; the admin sees all requests pinned on a live map and updates order status from a dashboard. Every camper carries a unique QR code — the system always knows which camper is at which address. Security deposits, damage deductions, and invoices are recorded automatically, turning a memory-based business into an auditable ledger.

**Purpose:** Resume / portfolio **Target:** Full stack developer roles (Node.js + React) **Timeline:** No deadline — fully self-paced **Platform and hardware:** Windows 10/11, 16 GB RAM, no GPU **Stack:** React, HTML, CSS, JavaScript, Node.js, Express, PostgreSQL, Prisma ORM, Socket.io, JWT, bcrypt, Leaflet.js, qrcode (npm), PDFKit, Docker, Docker Compose, Jest, Supertest, React Testing Library

---

## Project File Structure

Source folders:

```
aquatrack/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── utils/
│   ├── tests/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── utils/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── docs/
    ├── README.md
    ├── ARCHITECTURE.md
    ├── DECISIONS.md
    ├── AI_BUILD_LOG.md
    ├── CHANGELOG.md
    ├── RUNBOOK.md
    ├── TESTING.md
    ├── PERFORMANCE.md
    └── CONTRIBUTING.md
```

Documentation file ownership:

| File | Created | Actively updated |
| --- | --- | --- |
| README.md | Phase 0 (stub) | After Phase 1.3 |
| ARCHITECTURE.md | Phase 0 (stub) | Every phase |
| DECISIONS.md | Phase 0 (stub) | Every phase (min 2 ADRs) |
| AI\_BUILD\_LOG.md | Phase 0 | Every phase (min 1 entry) |
| CHANGELOG.md | Phase 1.1 | End of every phase |
| RUNBOOK.md | Phase 1.6 | Phase 1.6 |
| TESTING.md | Phase 1.1 | Every phase |
| PERFORMANCE.md | Phase 1.3 | Phases 1.3, 1.4, 1.5 |
| CONTRIBUTING.md | Phase 1.6 | Phase 1.6 |

**DECISIONS.md** — An Architecture Decision Record (ADR) is a short log entry written every time you make a significant technical choice. Format: what situation led to the decision, what you decided, why, what trade-offs you accepted, and what you rejected. Having these written means you can answer "why did you choose X?" in every interview — with actual reasoning, not just "I had heard of it." Write entries at the moment of decision, not at the end of the phase.

**AI\_BUILD\_LOG.md** — A timestamped log of every meaningful moment where AI helped you build, decide, or debug something. Format: what problem you were solving, what you asked, what was suggested, what you accepted/changed/rejected, and what you learned. This is proof of intellectual ownership. Everyone uses AI to build things; almost no one documents what they changed and why. This file is what separates your project from a generated one.

---

# PHASE 0 — Foundations and Learning

> Goal: Understand every tool in the stack well enough to make decisions with it, set up the development environment, and scaffold the repository.

**Estimated time:** 2–4 weeks (you set the pace — do not skip this phase)

## Learning Map

| Technology | Why this project needs it | Learn this much | Skip this for now | Time to budget |
| --- | --- | --- | --- | --- |
| Node.js | Runs the backend server | How the event loop works, require vs import, fs module basics, async/await, running scripts with node and npm | Streams, worker threads, cluster mode | 3–4 days |
| Express | HTTP server and API routing | Setting up a server, defining routes, middleware, error handling, sending JSON responses | Advanced middleware patterns, streaming responses | 2–3 days |
| JavaScript async | Used everywhere in both frontend and backend | Promises, async/await, try/catch, setTimeout, fetch API | Generators, iterators, advanced metaprogramming | 2 days |
| PostgreSQL | Stores users, campers, orders, payments — all relational data | Installing locally, creating a database, basic SQL (SELECT, INSERT, UPDATE, DELETE, JOIN) | Stored procedures, replication, partitioning | 3 days |
| Prisma ORM | Talks to PostgreSQL from Node.js without raw SQL | Defining a schema, running migrations, basic CRUD with Prisma Client | Advanced relation queries, raw SQL escape hatches | 2–3 days |
| React | Frontend UI | Functional components, useState, useEffect, props, React Router, fetch inside useEffect | Class components, Redux, SSR | 5–7 days |
| JWT (jsonwebtoken) | Authenticates users without sessions | What a JWT is, signing a token, verifying a token, where to store it in the browser | OAuth, refresh token rotation (covered in Phase 1.1) | 1 day |
| bcrypt | Hashes passwords before storing them | What hashing is vs encryption, bcrypt.hash, bcrypt.compare | Salt rounds tuning | 1 day |
| Socket.io | Powers the live guided chat | How WebSockets differ from HTTP, socket.io server setup, emitting and listening to events | Namespaces, rooms at scale | 2–3 days |
| Leaflet.js | Shows the admin map with order pins | Adding a Leaflet map to React, adding markers, handling click events | Routing layers, clustering, offline tiles | 2 days |
| qrcode (npm) | Generates unique QR codes per camper | Generating a QR code from a string, saving as a PNG or SVG | QR scanning (handled by browser camera API) | 1 day |
| PDFKit | Generates invoices as PDFs | Creating a PDF document, adding text and tables, piping to a response | Advanced layouts, embedded fonts | 1–2 days |
| Docker and Docker Compose | Runs the full stack locally in containers — makes it portable for the mobile conversion later | Writing a Dockerfile for Node.js and React, writing a docker-compose.yml with backend + frontend + PostgreSQL, running and stopping containers | Kubernetes, multi-stage builds | 3–4 days |
| Jest and Supertest | Tests the backend API | Writing a test with describe/it/expect, testing an Express route with Supertest, running tests with npm test | Mocking complex dependencies, coverage thresholds | 2 days |
| Git | Version control | Branching, committing, pushing, writing a good commit message | Advanced rebasing, cherry-pick | 1 day if not already known |

**You are ready when you can do all of these (build each before Phase 1.1):**

- Node.js: Write a script that reads a file and prints its contents using async/await.
- Express: Build a route that accepts a POST request with a JSON body and returns a response.
- PostgreSQL + Prisma: Define a User model, run a migration, and insert a row.
- React: Build a component that fetches data from a local Express endpoint on mount and renders it.
- Socket.io: Get a message to travel from a browser tab to the server and back in the same local setup.
- Docker: Run your Express server inside a Docker container and hit it from your browser.

## Environment Setup Tasks

- [ ] Install Node.js (LTS), npm, Git, Docker Desktop for Windows, VS Code
- [ ] Install PostgreSQL locally or run it via Docker Compose from the start
- [ ] Create the aquatrack/ repository on GitHub with a proper .gitignore
- [ ] Set up backend/ with Express and Prisma initialized
- [ ] Set up frontend/ with Vite + React
- [ ] Write docker-compose.yml with backend, frontend, and PostgreSQL services
- [ ] Confirm: docker compose up runs all three services without errors
- [ ] Create all documentation files in docs/ with headers only
- [ ] Write your first AI\_BUILD\_LOG.md entry

## Learning Checkpoints

> Understand these before writing Phase 1.1 code.

- [ ] **Event loop**: What is the Node.js event loop, and why does blocking it cause problems?
- [ ] **Async/await**: What happens when you forget the await keyword — what does the function return?
- [ ] **JWT**: What three parts does a JWT have, and where should you store it in the browser — and why not localStorage?
- [ ] **WebSockets vs HTTP**: Why can't you use a normal HTTP request for real-time chat — what problem does WebSocket solve?
- [ ] **Docker**: What is the difference between an image and a container?
- [ ] **Prisma migration**: What happens to existing data when you change a model and run prisma migrate dev?

## Risks (Phase 0)

| Risk | How likely | What to try first |
| --- | --- | --- |
| Docker Desktop on Windows causes networking issues between containers | Medium | Use host.docker.internal as the hostname, check Docker Desktop WSL2 integration setting |
| PostgreSQL port conflicts with an existing local install | Low | Change the host port mapping in docker-compose.yml (e.g. 5433:5432) |
| Learning map feels too big and overwhelming | High | Spend one day per row, build the ready-when test, move on even if it does not feel perfect |
| Vite setup produces errors on Windows due to file path differences | Low | Use forward slashes in all config paths, check for CRLF line ending issues |

## Documentation Tasks (Phase 0)

- [ ] DECISIONS.md — ADR: Why PostgreSQL over MongoDB for this project
- [ ] DECISIONS.md — ADR: Why Prisma over raw SQL or another ORM
- [ ] DECISIONS.md — ADR: Why Leaflet.js over Google Maps
- [ ] AI\_BUILD\_LOG.md — First entry: what you used AI for in Phase 0, what you accepted, what you changed
- [ ] ARCHITECTURE.md — Stub with section headers: System Overview, Data Flow, Tech Stack Decisions, Known Trade-offs

## Eval: Phase 0 is Done When

- [ ] docker compose up starts backend, frontend, and PostgreSQL with no errors
- [ ] A test React component successfully fetches from a test Express endpoint
- [ ] All six ready-when tests are completed
- [ ] DECISIONS.md has at least 3 ADRs
- [ ] AI\_BUILD\_LOG.md has at least 1 entry
- [ ] All documentation files exist in docs/ with headers

## Cut Line (Phase 0)

- **Must keep:** Docker Compose running, Prisma connected to PostgreSQL, React fetching from Express, all doc files stubbed
- **Can drop without breaking the phase:** PDFKit and qrcode learning (you will learn them when needed in Phase 1.3 and 1.5), Jest setup (move to Phase 1.1 start)

---

# PHASE 1.1 — Auth and Roles

> Goal: Users and the admin can sign up, log in, and access role-appropriate screens. JWT protects all future routes.

## Learning Checkpoints

- [ ] **JWT expiry**: What happens when a JWT expires — what should your frontend do?
- [ ] **Role-based access**: How do you prevent a regular user from hitting an admin-only endpoint?
- [ ] **bcrypt**: Why is bcrypt slow by design — and why is that a feature, not a bug?

## Tasks

### Backend

- [ ] Design the User model in Prisma: id, name, phone, email, passwordHash, role (USER/ADMIN), createdAt
- [ ] POST /api/auth/register — validates input, hashes password with bcrypt, saves user, returns JWT
- [ ] POST /api/auth/login — verifies password, returns JWT with role in payload
- [ ] GET /api/auth/me — protected route, returns current user from JWT
- [ ] Auth middleware that verifies JWT and attaches user to req.user
- [ ] Admin middleware that checks req.user.role === ADMIN
- [ ] Seed script that creates one admin user (credentials in .env, never committed)

### Frontend

- [ ] Reviews page — static, visible before login (shows placeholder review cards)
- [ ] Register page — form with name, phone, email, password
- [ ] Login page — email and password, with a "use fingerprint" button (uses browser Web Authentication API if supported, falls back to password gracefully)
- [ ] On login, store JWT in memory via React context — not in localStorage
- [ ] Protected route wrapper that redirects to login if no JWT
- [ ] Admin login lands on the admin dashboard stub; user login lands on the chat screen stub
- [ ] Hamburger menu (top-left) with links: Home, Profile, Helpline (admin phone number)
- [ ] Profile page stub

### Security Notes

- All secrets (DATABASE\_URL, JWT\_SECRET) go in .env — .env is in .gitignore from Phase 0
- JWT stored in memory (React context), not localStorage — log this decision in DECISIONS.md
- Minimum bcrypt salt rounds: 10
- Admin seed credentials only in .env, never hardcoded

## Risks (Phase 1.1)

| Risk | How likely | What to try first |
| --- | --- | --- |
| Web Authentication API (fingerprint) not supported on all browsers | Medium | Detect support with window.PublicKeyCredential and show password login if unavailable |
| JWT stored in memory is lost on page refresh | Medium | Implement a silent GET /api/auth/me call on app load using an httpOnly cookie alongside the in-memory token |
| Prisma migration fails because schema changed after seed | Low | Drop and recreate the dev database, re-run prisma migrate dev |
| CORS errors when React calls Express during local dev | High | Add cors() middleware to Express with the React dev server origin, log it in DECISIONS.md |

## Documentation Tasks (Phase 1.1)

- [ ] DECISIONS.md — ADR: Why JWT over sessions, and why memory storage over localStorage
- [ ] DECISIONS.md — ADR: How the two-role system (USER/ADMIN) is enforced at the middleware level
- [ ] AI\_BUILD\_LOG.md — log what AI helped with in this phase and what you changed
- [ ] ARCHITECTURE.md — fill in the auth flow section end-to-end
- [ ] CHANGELOG.md — first entry for Phase 1.1 completion
- [ ] TESTING.md — document what is tested and what is deliberately not tested

## Eval: Phase 1.1 is Done When

- [ ] A new user can register, log in, and reach the (stub) chat screen
- [ ] The admin can log in and reach the (stub) admin dashboard
- [ ] A request to an admin-only endpoint with a user JWT returns 403
- [ ] A request with no JWT returns 401
- [ ] DECISIONS.md has at least 2 new ADRs
- [ ] AI\_BUILD\_LOG.md has at least 1 new entry

## Cut Line (Phase 1.1)

- **Must keep:** Register, login, JWT middleware, role check, protected routes
- **Can drop without breaking the phase:** Fingerprint login (move to an extension), reviews page content (keep the page stub)

---

# PHASE 1.2 — Security Deposit

> Goal: A new user pays a one-time security deposit before they can place orders. The admin can deduct from it for damage and the balance is always visible.

## Learning Checkpoints

- [ ] **State machines**: What are the possible states of a user's deposit (unpaid, paid, partially deducted, fully deducted)? Draw it on paper before writing any code.
- [ ] **Transactions in Prisma**: Why do you need a database transaction when deducting from a deposit and recording the reason at the same time?

## Tasks

### Backend

- [ ] Add to User model: depositPaid (boolean), depositAmount, depositBalance
- [ ] POST /api/deposit/pay — marks deposit as paid (simulate payment; no payment gateway needed)
- [ ] GET /api/deposit/balance — returns current deposit balance for the logged-in user
- [ ] POST /api/deposit/deduct (admin only) — deducts an amount with a reason, records it in a DepositTransaction table using a Prisma transaction
- [ ] Any user with depositPaid: false gets a 403 from any order endpoint (middleware check)

### Frontend

- [ ] After first login, if deposit is not paid, show a Pay Security Deposit screen before anything else
- [ ] Deposit screen: explain what it is, show the amount, a Pay Now button (calls the API, no real payment flow)
- [ ] Profile page: show deposit balance and a table of deductions with reasons and dates

## Risks (Phase 1.2)

| Risk | How likely | What to try first |
| --- | --- | --- |
| Prisma transaction syntax is unfamiliar | Medium | Read the Prisma docs section on prisma.$transaction, build a small isolated test before wiring it in |
| Deposit state gets out of sync if the deduction API is called twice quickly | Low | Use prisma.$transaction atomically and return the new balance in the same response |

## Documentation Tasks (Phase 1.2)

- [ ] DECISIONS.md — ADR: Why no payment gateway (simulated payment is a deliberate scope decision)
- [ ] DECISIONS.md — ADR: Why a separate DepositTransaction table instead of a single balance field
- [ ] AI\_BUILD\_LOG.md — log this phase's AI interactions
- [ ] ARCHITECTURE.md — add the deposit flow to the data flow section

## Eval: Phase 1.2 is Done When

- [ ] A new user cannot reach the order flow until deposit is marked paid
- [ ] Admin can deduct an amount with a reason and it appears in the user's history
- [ ] Deposit balance on the profile page reflects all deductions correctly
- [ ] DECISIONS.md has at least 2 new ADRs

## Cut Line (Phase 1.2)

- **Must keep:** Deposit gate on orders, pay endpoint, deduct endpoint, balance display
- **Can drop without breaking the phase:** Deduction history table on profile (show balance only, add history later)

# PHASE 1.3 — Camper Inventory and QR Tracking

> Goal: Every camper has a unique ID and QR code. The system always knows which camper is at which user's address.

## Learning Checkpoints

- [ ] **QR codes**: What information will you encode in the QR — just the camper ID, or a full URL? What are the trade-offs of each?
- [ ] **Relational modelling**: How do you model a camper being assigned to a user? What happens to that record when the camper is returned?

## Tasks

### Backend

- [ ] Camper model: id (UUID), qrCode (string), status (AVAILABLE / ASSIGNED / DAMAGED), assignedToUserId (nullable FK), assignedAt (nullable datetime)
- [ ] CamperHistory model: camperId, userId, assignedAt, returnedAt — one row per assignment
- [ ] POST /api/campers (admin only) — creates a new camper, generates a UUID, generates a QR code PNG using the qrcode library, stores the path in the DB
- [ ] GET /api/campers (admin only) — lists all campers with status and current holder
- [ ] GET /api/campers/:id — returns camper details and full assignment history
- [ ] PATCH /api/campers/:id/assign (admin only) — assigns a camper to a user, opens a CamperHistory row
- [ ] PATCH /api/campers/:id/return (admin only) — marks camper returned, closes the CamperHistory row
- [ ] PATCH /api/campers/:id/damage (admin only) — marks camper as DAMAGED, triggers a deposit deduction

### Frontend (admin)

- [ ] Admin camper list page: table of all campers, status, current holder, QR code download button
- [ ] Add camper button that calls the create endpoint and refreshes the list

## Results to Record (Phase 1.3)

- [ ] How long does the backend take to generate 20 QR codes in sequence? Log the result in PERFORMANCE.md.

## Risks (Phase 1.3)

| Risk | How likely | What to try first |
| --- | --- | --- |
| QR code files pile up in the filesystem with no cleanup strategy | Low | Store QR codes in an /uploads/qr/ folder tracked in .gitignore, document the path in RUNBOOK.md |
| Admin accidentally assigns the same camper twice | Medium | Add a DB-level check: a camper with status ASSIGNED cannot be assigned again (return a 409) |
| UUID collision | Very low | UUID v4 collision probability is negligible; note this in DECISIONS.md and move on |

## Documentation Tasks (Phase 1.3)

- [ ] DECISIONS.md — ADR: What data is encoded in the QR code (camper ID only vs full URL)
- [ ] DECISIONS.md — ADR: Filesystem storage for QR images vs storing as base64 in the DB
- [ ] AI\_BUILD\_LOG.md — log this phase's AI interactions
- [ ] PERFORMANCE.md — first entry: QR generation benchmark
- [ ] ARCHITECTURE.md — update with camper tracking flow

## Eval: Phase 1.3 is Done When

- [ ] Admin can create a camper and download its QR code
- [ ] Admin can assign a camper to a user and the status changes to ASSIGNED
- [ ] Admin can return a camper and the CamperHistory row closes with a returnedAt timestamp
- [ ] A camper with status ASSIGNED cannot be assigned again (returns an error)
- [ ] DECISIONS.md has at least 2 new ADRs
- [ ] PERFORMANCE.md has its first entry

## Cut Line (Phase 1.3)

- **Must keep:** Camper CRUD, assign/return flow, QR generation, CamperHistory table
- **Can drop without breaking the phase:** Damage flow (wire it in Phase 1.5 when the invoice is ready), QR download on the admin UI (just log the path for now)

---

# PHASE 1.4 — Admin Dashboard and Live Map

> Goal: Admin sees all pending order requests as pins on a live map and can update order status from the dashboard.

## Learning Checkpoints

- [ ] **Leaflet in React**: How do you prevent Leaflet from throwing errors when React re-renders the component that holds the map?
- [ ] **Socket.io targeting**: When a user places an order, only the admin should receive the new pin event — how do you target only the admin's socket connection?

## Tasks

### Backend

- [ ] Order model: id, userId, camperId (nullable), type (NEW\_CAMPER / EXCHANGE / REFILL), status (REQUESTED / CONFIRMED / EN\_ROUTE / DELIVERED / CANCELLED), locationLat, locationLng, locationLabel, lastUsedLat, lastUsedLng, createdAt, updatedAt
- [ ] POST /api/orders — creates an order, requires depositPaid, emits a Socket.io order:new event to the admin socket
- [ ] PATCH /api/orders/:id/status (admin only) — updates order status, emits order:updated back to the specific user's socket
- [ ] GET /api/orders (admin only) — lists all active orders with user info and location
- [ ] Socket.io server: on new order emit order:new to admin; on status change emit order:updated to the specific user

### Frontend (admin)

- [ ] Admin dashboard: Leaflet map centered on a configurable default location, markers for each active order
- [ ] Clicking a marker shows a popup with: user name, order type, timestamp, and status action buttons (Confirm, En Route, Delivered, Cancel)
- [ ] Status updates call the PATCH endpoint and the marker updates on the map in real time

### Frontend (user - location selection)

- [ ] On the chat order initiation, after confirming the order type: show three location options — last used location, pick on map, enter address manually
- [ ] Store last-used location in the user's profile on the backend after each order

## Results to Record (Phase 1.4)

- [ ] How long does the admin map take to load and render with 10 active orders? Log in PERFORMANCE.md.

## Risks (Phase 1.4)

| Risk | How likely | What to try first |
| --- | --- | --- |
| Leaflet throws Map container already initialized on React hot reload | High | Use a useEffect cleanup function to call map.remove() and use a ref to track initialisation |
| Socket.io connection drops and the admin misses an order:new event | Medium | On reconnect, fetch all active orders from the REST endpoint and re-render the map |
| Leaflet default marker icons break in a Vite build | High | Manually import and configure the icon URLs — this is a known Leaflet and bundler issue, log it in DECISIONS.md |

## Documentation Tasks (Phase 1.4)

- [ ] DECISIONS.md — ADR: Why Leaflet over Google Maps (no billing, no API key, open source, sufficient for portfolio)
- [ ] DECISIONS.md — ADR: REST for order creation combined with Socket.io for real-time updates — why not WebSocket-only
- [ ] AI\_BUILD\_LOG.md — log this phase's AI interactions
- [ ] ARCHITECTURE.md — add the real-time order event flow
- [ ] PERFORMANCE.md — map load time with active orders

## Eval: Phase 1.4 is Done When

- [ ] Admin opens the map and sees all active order pins
- [ ] Admin clicks a pin, updates order status, and the user receives the update in real time (verify in two browser tabs)
- [ ] User can select from three location options before confirming an order
- [ ] On socket disconnect and reconnect, active orders reappear on the admin map
- [ ] DECISIONS.md has at least 2 new ADRs

## Cut Line (Phase 1.4)

- **Must keep:** Order model, map with pins, status update flow, Socket.io events in both directions
- **Can drop without breaking the phase:** Pick-on-map location option (use last-used or manual text for now), map clustering for many pins

---

# PHASE 1.5 — Guided Chat and Invoice

> Goal: The user's main screen is a guided chat. Order events trigger automated messages. Delivery completion generates a PDF invoice dropped into the chat.

## Learning Checkpoints

- [ ] **State machines again**: Map out the full chat message sequence on paper — which event triggers which message, and from which side?
- [ ] **PDFKit streaming**: PDFKit pipes a PDF to a Node.js response stream. What happens if the client disconnects mid-stream?

## Tasks

### Backend

- [ ] ChatMessage model: id, userId, sender (USER / SYSTEM / ADMIN), messageType (ACTION / STATUS / INVOICE), body (text or null), invoiceUrl (null or PDF path), createdAt
- [ ] On each order status event (created, confirmed, en route, reached, delivered): write a system ChatMessage using a predefined template
- [ ] On status delivered: generate a PDF invoice with PDFKit (order details, camper ID, date, amount, deposit balance remaining), save it, write an INVOICE ChatMessage pointing to the file
- [ ] GET /api/chat/:userId — returns full chat history (admin can read any user's chat; user reads their own)
- [ ] GET /api/invoices/:orderId — streams the PDF to the browser
- [ ] On admin reaching the user's location: also emit a browser notification event via Socket.io (uses the browser Notifications API — no third-party push service)

### Frontend (user)

- [ ] Main screen: translucent map background, chat messages overlaid in a scrollable list
- [ ] Bottom of chat: quick-action buttons when no active order — I need a new camper, Camper exchange, Camper refill
- [ ] Tapping a quick-action shows a pop-up with order summary and a Confirm button
- [ ] Confirming calls POST /api/orders and the first system message appears in chat
- [ ] System messages render as a different bubble style from action buttons
- [ ] Invoice message renders a Download Invoice button that fetches the PDF

### Frontend (admin)

- [ ] Reached at your place button on the order popup — emits the notification event to the user
- [ ] Call user button — opens a tel: link with the user's phone number

## Risks (Phase 1.5)

| Risk | How likely | What to try first |
| --- | --- | --- |
| PDFKit PDF generation blocks the event loop on slow hardware | Low | Invoices are small; note in DECISIONS.md that a job queue is the production-scale solution |
| Browser Notifications API requires explicit user permission | Medium | Request permission on login, handle denial gracefully (fall back to in-app messages only) |
| Chat message order gets scrambled with concurrent Socket.io events | Medium | Add createdAt timestamp to all messages and sort on the frontend before rendering |
| Translucent map background makes chat bubbles hard to read | Medium | Add a semi-transparent overlay between map and chat; adjust with CSS backdrop-filter |

## Documentation Tasks (Phase 1.5)

- [ ] DECISIONS.md — ADR: Why no third-party push service (browser Notifications API is sufficient for portfolio scale)
- [ ] DECISIONS.md — ADR: PDF generation approach — PDFKit streaming vs pre-rendered file
- [ ] AI\_BUILD\_LOG.md — log this phase's AI interactions
- [ ] ARCHITECTURE.md — add the chat message lifecycle and invoice generation flow
- [ ] PERFORMANCE.md — PDF generation time for a typical invoice

## Eval: Phase 1.5 is Done When

- [ ] User taps a quick-action button, confirms, and sees the first system message appear in chat immediately
- [ ] Admin updates order status and the user sees the corresponding chat message in real time
- [ ] On delivery, a PDF invoice appears in chat and is downloadable with one click
- [ ] The Call user button on the admin side opens the phone dialer with the user's number
- [ ] DECISIONS.md has at least 2 new ADRs

## Cut Line (Phase 1.5)

- **Must keep:** Quick-action buttons, confirmation pop-up, automated system message flow, invoice generation and download
- **Can drop without breaking the phase:** Browser push notifications (keep in-app messages only for now), Reached button (admin can update status to delivered directly)

---

# PHASE 1.6 — Docker Pipeline, Testing, and Documentation

> Goal: The full stack runs cleanly in Docker, the backend has meaningful test coverage, and all documentation files are complete and accurate.

## Learning Checkpoints

- [ ] **Docker Compose networking**: How do backend and frontend containers talk to each other, and how is that different from talking to the host machine?
- [ ] **Supertest**: Supertest starts its own HTTP server for each test run — why is that better than testing against a running server?
- [ ] **What to test**: What is the difference between a unit test and an integration test? Which delivers more value for an API project like this?

## Tasks

### Docker

- [ ] Finalize multi-service docker-compose.yml: backend, frontend, PostgreSQL, all with correct networking and environment variable injection from .env
- [ ] Backend Dockerfile: node:lts-alpine base, copy package files, npm ci, copy source, CMD to start the server
- [ ] Frontend Dockerfile: build stage with node, production stage with nginx serving the React build
- [ ] docker compose up --build starts the full stack from scratch with no manual steps
- [ ] .env.example committed to the repo with all required keys and placeholder values

### Testing

- [ ] Jest and Supertest setup on the backend
- [ ] Tests for: register, login, unauthorized access to protected routes, deposit pay and deduct, order creation, order status update
- [ ] npm test runs all tests and they pass inside Docker

### Documentation (finalize all files)

- [ ] README.md — finalize: description, architecture diagram, tech stack table with one-line justification per tool, local setup (clone to running in under 5 minutes using Docker), screenshots, performance numbers from PERFORMANCE.md
- [ ] RUNBOOK.md — how to start, stop, and restart services, how to run migrations, how to rotate secrets
- [ ] CONTRIBUTING.md — local setup, branch naming convention, how to run tests, how to add a new order type
- [ ] TESTING.md — what is tested, what is not tested and why, how to run tests

## Risks (Phase 1.6)

| Risk | How likely | What to try first |
| --- | --- | --- |
| Backend container cannot reach PostgreSQL because migrations have not run yet at startup | High | Use wait-for-it.sh or a startup check in the Docker entrypoint before running prisma migrate deploy |
| Test database pollutes the development database | Medium | Use a separate DATABASE\_URL for tests pointing to a test DB, run it under a Docker Compose test profile |
| README screenshots go out of date immediately | Low | Take screenshots in the final hour before pushing to GitHub, note this in CONTRIBUTING.md |

## Documentation Tasks (Phase 1.6)

- [ ] DECISIONS.md — ADR: Why nginx serves the React build in the production Docker stage
- [ ] DECISIONS.md — ADR: Which parts of the API are integration-tested vs unit-tested and why
- [ ] AI\_BUILD\_LOG.md — final entry: overall reflection on AI use across the entire project
- [ ] All remaining documentation files finalized and accurate

## Eval: Phase 1.6 is Done When

- [ ] docker compose up --build runs the entire stack from scratch with zero manual steps
- [ ] npm test passes all tests inside the Docker environment
- [ ] README has: description, stack table, setup steps that work on a fresh machine, at least 2 screenshots
- [ ] All 9 documentation files are complete, not just stubbed
- [ ] DECISIONS.md has at least 10 ADRs across all phases

## Cut Line (Phase 1.6)

- **Must keep:** Docker Compose full stack build, auth and order tests, finalized README and RUNBOOK
- **Can drop without breaking the phase:** Frontend tests (backend coverage is the interview talking point), CONTRIBUTING.md (write it last before publishing)

---

# PHASE 2 — Mobile App (Optional)

> Goal: Convert the web app into an installable app on a phone.

This phase is intentionally light. Expand it only when you decide to build it.

Option A — PWA: Add a manifest.json and a Service Worker to the existing React app. It becomes installable on Android from the browser. Lowest effort, no new framework to learn, works with everything already built.

Option B — React Native with Expo: Rewrite the frontend in React Native using Expo. The backend stays exactly the same — Docker ensures it. Higher effort, but produces a native app that runs on iOS and Android and looks like a real product on a resume.

When you get here, log the choice and the reasons in DECISIONS.md. That ADR will be one of the most interesting ones in the file.

---

# Resume Bullet (DRAFT)

This is a draft. Fill in the actual numbers from PERFORMANCE.md after you build.

Built AquaTrack, a full stack water delivery tracking web app (React, Node.js, PostgreSQL, Socket.io, Docker), featuring real-time order management via WebSockets, QR-code-based camper asset tracking across approximately N campers, automated PDF invoice generation, and a JWT-secured two-role auth system; replaced a phone-call-based order process with a guided chat flow, reducing coordination time from approximately X minutes to approximately Y seconds per order.

---

# Interview Talking Points (DRAFT)

These are draft prompts. Sharpen each one with your real answers after you build.

**Phase 0 and stack decisions:**

- Why Node.js when your background is Java? What did you have to learn and what surprised you most?
- Why Prisma over raw SQL — and what trade-offs did you accept?
- Why Leaflet instead of Google Maps for the admin map?

**Auth and Security (Phase 1.1):**

- Why did you store the JWT in memory instead of localStorage?
- How does your middleware enforce role separation between users and the admin?

**Real-time (Phases 1.4 and 1.5):**

- What happens if the admin's Socket.io connection drops — how does the system recover and ensure no orders are missed?
- Walk me through what happens from the user tapping I need a camper to the admin seeing the pin on the map.

**Camper tracking (Phase 1.3):**

- How did you model the camper assignment history — and what does that table let you query that a simple status field would not?
- What is encoded in the QR code, and why did you choose that over encoding a full URL?

**Docker (Phase 1.6):**

- Why Docker for a portfolio project — what does it give you that running Node locally does not?
- What is the difference between your development Docker Compose setup and the production one?

---

Once your project is deployed and you have completed the core phases, come back and share your DECISIONS.md, AI\_BUILD\_LOG.md, and PERFORMANCE.md. Claude will generate your final resume bullet and interview answers based on what you actually built, the real decisions you made, and the real numbers you measured — which will be significantly stronger than any draft written before you started.
