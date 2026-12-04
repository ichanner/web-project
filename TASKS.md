# TableTap (CS554 Final Project) — Task Division & Execution Plan

## 1. Current Baseline (Already Completed)
- **Repository & Contract**: Project layout, API sketch, and Socket.io room/event contracts defined in `README.md`.
- **Backend Skeleton (`server/`)**:
  - `server/package.json` configured with Express, Socket.io, MongoDB, Redis, `express-session`, `connect-mongo`, `bcrypt`, `multer`, `imagemagick`, and `qrcode`.
  - `server/src/app.js` initialized with Express, CORS, JSON parsing, error handlers, and `GET /api/health`.
  - `server/src/config/` configured (`settings.js`, `mongoConnection.js`, `redisConnection.js`, and `mongoCollections.js` with `restaurants`, `users`, `categories`, `menuItems`, `tables`, `orders`, and `serviceRequests`).
- **Frontend (`web/`)**: Directory initialized with `.env.local` (Next.js 14 App Router codebase still to be scaffolded).

---

## 2. Role & Task Assignment Table

| Member | Primary Area | Detailed Tasks & Deliverables | Key Technologies | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Haoxuan Li** | **Backend Core, Data Layer, Auth & Media Pipeline** | 1. **Server Skeleton & DB/Redis Config**: Express setup, MongoDB & Redis connections, collection helpers.<br>2. **Auth & Security**: Staff login/logout (`POST /api/auth/login`), `bcrypt` password hashing, `express-session` + `connect-mongo`, role-based access middleware (`manager`, `kitchen`, `server`), server-side input validation & NoSQL-injection prevention.<br>3. **Signed Table Tokens**: Generate & verify signed QR tokens for tables so diners cannot place orders for other tables.<br>4. **Data & Caching Layer**: CRUD logic for menus, categories, tables, users, orders, and service requests; Redis caching for restaurant menus (with invalidation on edit) and live active-order queue.<br>5. **REST API Routes**: Implement `/api/diner/*`, `/api/kitchen/orders`, `/api/orders/:id/items/:itemId`, `/api/floor`, `/api/admin/*`, and `/api/analytics?days=14`.<br>6. **ImageMagick Pipeline**: `multer` upload endpoint that resizes, crops, compresses, and converts menu item photos to WebP (thumbnail + detail sizes).<br>7. **Seed Script**: Implement `server/seed.js` with sample restaurant, staff accounts, categories, menu items, tables, and historical orders for analytics. | Express, MongoDB, Redis, `bcrypt`, `express-session`, `multer`, `imagemagick`, `qrcode` | **Part 1 Done**<br>(Parts 2–7 To Do) |
| **Ian Channer** | **Real-Time Socket.io Layer & Kitchen Display System (KDS)** | 1. **Socket.io Server Setup**: Attach Socket.io to the HTTP server in `server/src/app.js`; implement room joining/leaving for `restaurant:<id>` (staff) and `session:<id>` (diner).<br>2. **Real-Time Event Emitters/Handlers**: Wire server-side emissions for `order:new`, `order:updated`, `table:closed`, `service:request`, `service:ack`, `menu:soldout`, and `menu:updated`.<br>3. **Shared Frontend Socket & Auth Helpers**: Create reusable Socket.io client hook/provider and staff login page (`/login`) in `web/`.<br>4. **Kitchen Display Screen (`/kitchen`)**: Display incoming orders in arrival order; allow cooks to update each item's status (`received` -> `preparing` -> `ready`) and mark items as sold out in real time. | Socket.io (Server & Client), Next.js, React, CSS3 | **To Do** |
| **Adrian Wong** | **Next.js Foundation, Styling System & Diner Experience** | 1. **Next.js 14 App Router Setup**: Initialize `web/package.json` and App Router structure, global layout, and CSS3 design system (Flexbox/Grid responsive layouts, CSS variables for theming, status transition animations).<br>2. **Diner Menu Page (SSR)**: Server-side rendered public menu page when scanning a table QR code (`/t/[token]`), validating the signed table token.<br>3. **Menu Browsing & Filtering**: Category navigation and dietary tag filters (e.g., vegetarian, gluten-free, spicy) with real-time sold-out badge updates via Socket.io.<br>4. **Order Builder & Cart**: Item detail view, customization/modifiers, special notes input, and cart submission (`POST /api/diner/orders`).<br>5. **Live Order Tracker & Service Actions**: Real-time order status tracker (`received` -> `preparing` -> `ready`) in room `session:<id>`, plus "Call Server" and "Request Bill" actions (`service:request`). | Next.js 14 (App Router, SSR + Client Components), React, CSS3, Socket.io Client | **To Do** |
| **Peter Staker** | **Server Floor View, Manager Dashboard, Docker & Docs** | 1. **Server Floor View (`/floor`)**: Live grid of all tables and open orders; real-time visual/audio alerts when food is `ready` or a diner requests help/bill; actions to acknowledge service requests (`service:ack`), mark orders as served, and close tables (`table:closed`).<br>2. **Manager Admin Dashboard (`/admin`)**:<br>&nbsp;&nbsp;- Menu & category CRUD + item photo upload UI.<br>&nbsp;&nbsp;- Table management + downloadable/printable QR code generator.<br>&nbsp;&nbsp;- Staff account creation & role assignment.<br>&nbsp;&nbsp;- Order history & 14-day sales analytics view (best-selling items, busiest hours).<br>3. **Docker & Docker Compose**: Write `Dockerfile`s for `web/` and `server/` (with ImageMagick preinstalled) and root `docker-compose.yml` orchestrating `web`, `server`, `mongodb`, and `redis` so `docker compose up` runs the full stack.<br>4. **Documentation & QA**: Finalize `README.md` run instructions, environment variable docs, and coordinate end-to-end integration testing. | Next.js, React, CSS3, Socket.io Client, Docker, Docker Compose | **To Do** |

---

## 3. Recommended Execution Phases (To Avoid Blockers)

| Phase | Focus | Who | Outcome / Unblocks |
| :--- | :--- | :--- | :--- |
| **Phase 1: Core Foundations** | Finish DB/Redis helpers, Auth + Signed Tokens, `seed.js`, Next.js `web/` scaffold, and `docker-compose.yml` base. | **Haoxuan** (Backend/Seed), **Adrian** (`web/` scaffold), **Peter** (Docker Compose) | Everyone can run MongoDB, Redis, API, and Next.js locally with seeded test data. |
| **Phase 2: API & Real-Time Wiring** | Complete all REST endpoints + ImageMagick upload; attach Socket.io rooms & events (`order:new`, `order:updated`, etc.). | **Haoxuan** (REST APIs), **Ian** (Socket.io server + `/login`) | All API endpoints and socket events match `README.md` and are ready for UI integration. |
| **Phase 3: Role Interfaces (Parallel)** | Build Diner SSR menu + cart + tracker, Kitchen Display, Server Floor View, and Manager Dashboard in parallel. | **Adrian** (Diner), **Ian** (Kitchen), **Peter** (Floor + Admin) | All four user roles are feature-complete. |
| **Phase 4: Integration, Security & Polish** | Verify RBAC, XSS/NoSQL-injection guards, ImageMagick WebP output in Docker, CSS3 responsiveness, and full-stack `docker compose up` demo flow. | **All Members** | Submission-ready project matching all CS554 course objectives. |

---

## 4. Team Collaboration Rules
- **Single Source of Truth**: Keep `README.md` updated if any API path, payload shape, or Socket.io event name changes.
- **Branching**: Use one feature branch per area (e.g., `feat/server-core`, `feat/socket-kitchen`, `feat/diner-web`, `feat/floor-admin-docker`).
- **Syncing**: Always pull `main` before pushing, and open a PR for review if you modify files outside your assigned area.
