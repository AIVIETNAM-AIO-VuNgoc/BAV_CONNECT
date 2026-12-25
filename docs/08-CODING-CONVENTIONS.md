# 08 — Coding Conventions v1.0
## Coding standards
- JS ES Modules backend ('type':'module'); sequelize-cli config/migrations/seeders .cjs; if CLI cannot discover .cjs migration use explicit compatible configuration or migration runner, document and test. TS strict frontend, no any unless documented; ESLint + Prettier.
- File names kebab-case or module.suffix; classes PascalCase, functions/vars camelCase, constants UPPER_SNAKE_CASE; DB snake_case/plural. API camelCase. PK id; FK entity_id. Sequelize underscored timestamps; map field names explicitly and use tableName. UUID default in migration, code DB default not JS.
- Controllers HTTP mapping only, services business rules and DB transaction, repositories query/lock, middleware auth/permission/errors; no business logic in frontend or model hooks alone.
- Query includes explicit attributes, avoid N+1; all filters parameterized. DTO mapper strips internal fields; Zod schemas consume validated data, never mass-assign req.body. Prefer named exports and async/await; centralized errors.
- Migration one coherent change, naming YYYYMMDDHHMMSS-description.cjs, up/down order; seed idempotent by unique keys; no sync alter. New migration for change after shared environment, never edit applied migration.
- API route described in 06; OpenAPI generated/maintained with examples. Error format shared, requestId. Tests use independent data and DB isolation.
- FE components server by default; client components for hooks/interactive; TanStack Query keys ['listings',filters], ['listing',id], ['offers',direction,status], ['transactions',id]; invalidate on mutation/socket. Zustand for UI/transient auth state, no persist access or refresh tokens. Single-flight refresh with cross-tab coordination; clear cache/logout.
- Commit lockfile, .env.example placeholders; forbid secrets, personal data, binary proof; never upload production DB dumps to repo.

## Permissions seed contract
Names fixed; service checks ownership separately. STUDENT granted student capabilities (verified gate separately); moderator/student can coexist, admin has all listed permissions. Protect ADMIN minimum permissions and last active admin. No client-side role-dependent security.
| Permission key | STUDENT | MODERATOR | ADMIN |
|---|---|---|---|
| profile:write | yes | — | yes |
| listing:write | yes | — | yes |
| offer:write | yes | — | yes |
| transaction:participate | yes | — | yes |
| community:write | yes | — | yes |
| message:write | yes | — | yes |
| notification:read | yes | — | yes |
| review:write | yes | — | yes |
| report:create | yes | — | yes |
| matching:read | yes | — | yes |
| moderation:listing | — | yes | yes |
| moderation:community | — | yes | yes |
| moderation:report | — | yes | yes |
| moderation:verification | — | yes | yes |
| moderation:transaction | — | yes | yes |
| moderation:review | — | yes | yes |
| admin:user:read | — | yes | yes |
| admin:user:write | — | — | yes |
| admin:rbac | — | — | yes |
| admin:category | — | — | yes |
| admin:audit | — | — | yes |
| admin:analytics | — | — | yes |
Student scope: default STUDENT assigned to all ordinary accounts; moderator/admin staff may additionally hold STUDENT if they separately verify; UI admin routes require staff permissions. All active authenticated users can manage own identity and read own notifications, no privilege escalation. Admin action authorizations enforce ADMIN role plus named permission as indicated in 06.

## Git workflow
main protected/release, develop integration, feature/<issue>-short-name, fix/<issue>-short-name. PR into develop, at least 1 reviewer, CI green, squash merge; release PR develop→main. Conventional commits e.g. feat(offers): reserve barter items atomically, fix(auth): rotate refresh token, docs(db): clarify foreign keys. No force push shared branches. One task PR; link issue/migration/API changes and screenshot.
## Tests
| Tier | Tool | Coverage |
|---|---|---|
| Unit | Vitest | state machine, Zod, scores, permission utilities |
| Integration | Vitest/Supertest + real PostgreSQL | migrations, constraints, auth/authz, concurrent accept, rollback, job retry |
| E2E | Playwright | marketplace→transaction, verify/moderate, chat, mobile |
| Manual | Postman / UAT | cross-client sockets, OAuth/email/storage sandbox, admin UX |
Target service/business rules coverage >=80% (proposal, not substitute for critical scenarios). Test known errors 401/403/404/409/422 and malicious mass assignment, SQL injection, MIME spoofing, expired token, duplicate request. Test offer race using two concurrent requests and verify exactly 1 success + all related listings atomically RESERVED. Test cancel reopens; repeat confirm idempotent; no review before complete. Verify read authorization on attachments, reports, private proof.
## PR checklist
- [ ] Acceptance criteria and docs link
- [ ] lint/test/build and relevant integration test
- [ ] migration reversible, data-safe, seeds idempotent
- [ ] no secrets / personal data / debug stack
- [ ] UI responsive, labels/loading/empty/error
- [ ] API contract & permissions match 06
- [ ] change notes, known limitations, deployment/rollback
