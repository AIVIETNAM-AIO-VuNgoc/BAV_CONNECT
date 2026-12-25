# 10 — Deployment & Operations Guide v1.0
Đây là thiết kế/hướng dẫn để triển khai khi repo đã được code; các script, compose và workflow bên dưới là contract cần tạo ở BAV-01, chưa phải file executable có sẵn. Pin Node LTS compatible với Next/Sequelize, PostgreSQL 16, dùng npm lockfile. Dùng staging trước pilot.

## 1. Environment variables (.env.example)
Backend (placeholder, không commit thật):
```dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://bav_user:CHANGE_ME@localhost:5432/bav_connect
DATABASE_SSL=false
FRONTEND_ORIGIN=http://localhost:3000
API_PUBLIC_URL=http://localhost:4000
JWT_SECRET=GENERATE_STRONG_RANDOM_SECRET
JWT_ISSUER=bav-connect
JWT_AUDIENCE=bav-connect-web
ACCESS_TOKEN_TTL_SECONDS=900
REFRESH_TOKEN_TTL_DAYS=30
COOKIE_SECURE=false
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:4000/api/v1/auth/google/callback
OAUTH_STATE_SECRET=GENERATE_DIFFERENT_STRONG_RANDOM_SECRET
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
JOBS_ENABLED=true
LOG_LEVEL=info
DEMO_MODE=false
```
FE:
```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```
NEXT_PUBLIC vars are public; no secrets there. Generate 32+ random bytes per secret; validate env with Zod on boot. In test separate DATABASE_URL; guard refusing production database for destructive commands. Use TLS DB cert verification, configured trusted CA if needed, never disable verification in prod. Production cookie secure, explicit origins, OAuth callback exact allowed URL, smtp/storage credentials configured. For local email use dev inbox/sandbox; never send real email from tests.

## 2. Local setup (after initialization)
```bash
git clone <team-repo-url>
cd bav-connect
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# Fill values; compose defines db host port and matching local credentials
docker compose up -d db
cd backend
npm ci
npm run db:migrate
npm run db:seed
npm run dev
# separate terminal
cd frontend
npm ci
npm run dev
```
Docker Compose db: postgres:16, named volume, healthcheck pg_isready, local bind 127.0.0.1:5432, no shared default passwords in production. Create .env for compose interpolation or secure environment values. Backend expected scripts dev/start/lint/test/test:integration/db:migrate/db:migrate:undo/db:seed/db:seed:demo/admin:create; frontend dev/build/start/lint/test:e2e. Standard CLI migration/seed scripts load config from .sequelizerc and env; test .cjs discovery on pinned CLI. Setup PG extensions before migration if provider admin must grant creation. Run system seeds only; admin:create reads email + password securely via env/stdin; never bake credentials in seed. Demo seed only when DEMO_MODE=true and non-prod DB explicitly designated.

## 3. CI pipeline
PR develop/main: checkout → setup pinned Node + npm cache → npm ci in each package → Postgres service with test credentials → migrate (up/down/up on isolated DB) + seed → backend lint/unit/integration → frontend lint/typecheck/build → Playwright against test apps. Use secrets only for staging; mocks/dev adapters in tests for SMTP/OAuth/storage. Build artifact only after green. Lockfiles ensure repeatable versions.
## 4. Hosting recommendation
FE Vercel or compatible Next.js host; BE long-running Node container/VM service with Socket.IO support (not short-lived serverless function); PostgreSQL managed DB allowing pg_trgm/pgcrypto, internal DB access and backup. Check quotas/costs/provider feature availability at purchase time. Prefer same-site domain app.example.com/api.example.com, exact CORS and CSRF; if using default unrelated domains, configure same-site reverse proxy/websocket-capable domain prior to shipping.
- Build backend image with pinned Node base, npm ci --omit=dev (migration CLI installed in separate build/release job or prod dependency as needed), run non-root, no .env baked. Startup health probes /health/live /health/ready.
- Staging: provision separate DB + secrets, run migration job once, system seeds, deploy backend then frontend. Validate GET health, OAuth callback, login/refresh/logout cookie, email, uploads, chat 2 clients, full transaction, moderation.
- Production/demo: snapshot first, migrate once with deployment lock, run system seeds idempotent, deploy backend & frontend with compatible contracts. Enable scheduler only one instance initially; trust proxy configured exact hops, TLS for all transport. Do not auto-migrate from every server replica.
## 5. Monitoring & retention
Structured logs requestId/status/latency/error code, no token/proof/private message. Alert health fail/5xx/db connection exhaustion/scheduler failures; alert owner. Monitor p95 and query EXPLAIN. Limit upload size and request rate. Backup database at least daily in pilot (target), test restore to separate instance before release; media provider backups/asset cleanup strategy. Proof private purge after policy-approved retention (proposed 30d after resolution), tokens expiry cleanup, audit retention defined with group. Restrict staff and secret access. Incident response: disable affected operations, rotate leaked secret, revoke sessions, investigate logs, restore if needed, notify affected users under actual policy.
## 6. Rollback runbook
1. Stop writes if corruption risk; capture backup and version.
2. Revert app to previous compatible image and FE deploy, ensure migration backward compatible.
3. If incompatible, use tested forward fix; never blindly undo migration that drops live data. Restore verified backup only after explicit owner decision and assessing data loss.
4. Re-run health and core smoke, monitor; record incident and migration versions.
## 7. Launch checklist
- [ ] No secrets in Git history; production credentials and exact origins
- [ ] Student verification policy/external domain confirmed; no official-affiliation claims
- [ ] Fresh DB migration, seed, rollback rehearsed
- [ ] OAuth/SMTP/storage connected and tested
- [ ] Race, authz, upload and realtime tests pass; no critical defects
- [ ] Staging UAT and responsive checks, backup restored successfully
- [ ] Demo synthetic data and backup recording
