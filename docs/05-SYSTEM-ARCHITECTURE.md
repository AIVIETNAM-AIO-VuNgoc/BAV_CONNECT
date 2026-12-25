# 05 — System Architecture v1.0
## 1. Design decisions
Modular monolith, REST API + Socket.IO, 1 PostgreSQL database. Frontend độc lập Next.js App Router TS; backend Express JS ESM. Không Redis, Kafka, microservices ở v1; một backend instance cho socket/job ban đầu.
```mermaid
flowchart TD
 B[Browser / mobile] --> F[Next.js frontend]
 F -->|HTTPS REST /api/v1| A[Express API]
 B <-->|Socket.IO TLS| A
 subgraph Backend
 A --> M[Auth / RBAC / Zod middleware]
 M --> C[Controllers]
 C --> S[Domain services]
 S --> R[Repositories / Sequelize]
 J[Expiry / matching / cleanup jobs] --> S
 end
 R --> P[(PostgreSQL)]
 S --> I[Cloudinary private/public media]
 S --> E[SMTP / Google OAuth]
```

## 2. Technology baseline
| Layer | Choice |
|---|---|
| FE | Next.js App Router, TypeScript, Tailwind, shadcn/ui, React Hook Form, Zod |
| State | TanStack Query server state; Zustand transient UI (no secrets persistence) |
| BE | Node.js LTS (pin compatible version), Express, Sequelize, pg, ES Modules |
| DB | PostgreSQL 16 baseline; pgcrypto, pg_trgm; migrations via sequelize-cli |
| Auth | JWT, bcrypt, opaque refresh, Google OAuth, Nodemailer SMTP |
| Media | Cloudinary, upload backend mediated, private access cho proof/messages |
| Observability | Winston structured logs, request_id, health checks |
| Test | Vitest + Supertest + PostgreSQL test DB, Playwright |
| DevOps | npm lockfiles, Docker Compose, GitHub Actions; deploy FE Next.js host and long-running BE host |

Pin exact dependency/Node versions when initializing, check compatibility; don't use unverified latest. Backend and database must support WebSocket, job, connection pooling, pg extensions.

## 3. Source layout
```text
bav-connect/
  AGENTS.md
  docs/
  backend/
    src/
      config/ constants/
      database/
        models/ migrations/ seeders/
      modules/
        auth/ users/ roles/ permissions/ categories/
        listings/ offers/ transactions/ community/
        conversations/ messages/ notifications/
        reviews/ matching/ reports/ analytics/
      middlewares/ sockets/ jobs/ integrations/ utils/ routes/
      app.js
      server.js
    tests/
    .sequelizerc
    .env.example
    package.json
  frontend/
    src/
      app/ components/ features/ hooks/ services/
      stores/ schemas/ types/ lib/
    .env.example
    package.json
  .github/workflows/
  docker-compose.yml
  README.md
```
Module naming: listing.routes.js, listing.controller.js, listing.service.js, listing.repository.js, listing.validation.js, listing.constants.js. App factory for Supertest without listen; server creates HTTP server, Socket.IO and scheduler. No circular imports; shared cross-module services explicit dependency injection, no controller→controller. Transactions orchestrated in transaction service, repositories receive Sequelize transaction object. Keep side effects after commit.

## 4. Authentication & security
- Short access JWT (~15 min) in memory, claims sub/jti/exp/iss/aud; backend reads account status/roles/permissions each protected action, no trust stale client role.
- Opaque refresh random 32+ bytes, hash stored DB, HttpOnly cookie /api/v1/auth, SameSite=Lax, Secure production. Rotate under DB row lock, replay revoke family; client single-flight refresh + coordinate tabs; do not retry failed refresh automatically.
- Prefer same-site frontend/backend via own domain or reverse proxy; exact CORS allowlist and credentials only as needed. Refresh/logout/cookie endpoints check Origin + CSRF token if deployment needs cross-site cookie; never wildcard credentialed CORS.
- OAuth authorization code + PKCE + state, callback verify; do not put token in URL. Callback sets refresh cookie and redirect fixed allowed FE path; FE refresh obtains access. State short-lived signed/encrypted HttpOnly cookie.
- Zod validate params/body/query, limit payload, parameterized SQL. Helmet, auth/report/upload/chat rate limits. Backend derive actor, explicit response DTO (no password/token/secret).
- Upload multipart via authenticated API: magic byte, decode and re-encode image, strip EXIF, JPEG/PNG/WebP max 5MB each; enforce limits, use unguessable asset IDs. Proof & messages private signed short-lived delivery only after authorization; never public by default. Media orphan cleanup job deletes abandoned registered uploads or use atomic attachment endpoints (doc 06) and cleanup on DB failure.
- Public content moderation required before publish, private chat reports show only necessary evidence to assigned moderator.
- Logs exclude Authorization/Cookie/password/token/student code/proof; error responses no stack trace.

## 5. Consistency and realtime
Accept sequence:
```mermaid
sequenceDiagram
 participant U as Owner
 participant API as Offer Service
 participant DB as PostgreSQL
 participant WS as Socket.IO
 U->>API: POST /offers/:id/accept
 API->>DB: BEGIN + lock listings sorted + offer
 API->>DB: revalidate, create TX/items, reserve, reject competing offers, notifications
 alt invalid or conflict
 DB-->>API: rollback
 API-->>U: 409
 else valid
 DB-->>API: commit
 API-->>U: transaction
 API-->>WS: best-effort notification:new
 end
```
Concurrency: service obtains lock set incl related listing IDs per BR TXN-02, then lock rows consistently; query again and retry whole operation if expanded set. Ensure competing create uses locks for target and offer items; no gaps allowing phantom reservation. Socket events emitted only post-commit, no external I/O while DB locks held. DB authoritative; no guarantee realtime delivery, reconnect REST.
Socket handshake access token in auth field, authenticate expiry and ACTIVE; recheck permission/block on events; disconnect expired/suspended sockets; client reconnect with fresh token. Join private user:<id> room from token only; chat:join validates membership; no arbitrary room. REST creates messages (idempotent), socket for updates, no duplicate write channel.

## 6. Background processing
Single scheduler (Postgres advisory lock per job to avoid double run; if horizontal scale, dedicated scheduler). Every minute expire pending offers with expires_at <= now; locks listing first; every 5 min upsert fresh matching results in batches, re-evaluate source on demand; daily remove expired tokens per retention policy, purge proof and orphan uploads, keep audit policy. Job idempotent and retry with bounded backoff; log counts. Metrics derive SQL, no separate aggregate table initially.
## 7. Deployment topology
Local: FE localhost:3000, API localhost:4000, PostgreSQL localhost:5432 or Docker network. Production: FE host with Next server, long-lived backend supporting Socket.IO, managed PostgreSQL/private network, TLS, restricted CORS, media SMTP external. If browser cannot share same-site cookie, configure same-site domain/proxy first rather than weakening auth. /health/live and /health/ready check process and DB respectively. See 10.
