# 09 — Product Backlog & Delivery Plan v1.0
Priorities: P0 release blocker; P1 competition differentiator (target before demo); P2 future. Estimate person-days (PD), approximate, includes module tests. Team assumed 4: BE1 lead/database/transactions, BE2 marketplace/realtime, FE1 lead/main flow, FE2 community/admin/testing. Replan with actual competition timeline. Parallel BE/FE via API contract + fixtures marked demo.

| Issue | Priority | Story / deliverable | Dependency | Owner | PD | Acceptance |
|---|---|---|---|---|---:|---|
| BAV-01 | P0 | Monorepo, CI, env, Docker, lint, health, OpenAPI | — | BE1+FE1 | 3 | npm ci, lint/build, health |
| BAV-02 | P0 | 37 schema migrations in phased groups, models + seeds | 01 | BE1 | 4 | up/down/up, FK/unique/check |
| BAV-03 | P0 | Auth+RBAC+verification email/reset/Google | 02 | BE1 | 5 | FR-01, role seed; replay test |
| BAV-04 | P0 | Login/register/settings and profile UI | 03 | FE1 | 4 | safe session, states |
| BAV-05 | P0 | Student verification + profile/block | 03 | BE2 | 3 | FR-02/03, private proof |
| BAV-06 | P0 | Listing CRUD, search, image, favorites | 02,03 | BE2 | 5 | FR-04/05, immutable ownership |
| BAV-07 | P0 | Home/Marketplace/form/detail/favorites | 01,06 | FE1 | 5 | sale/exchange/giveaway/wanted |
| BAV-08 | P0 | Offer create/accept/expire/withdraw/reject | 06 | BE1 | 4 | FR-06/07, race test |
| BAV-09 | P0 | Transactions/confirm/cancel/dispute/review | 08 | BE1 | 4 | FR-08/11, atomic + review |
| BAV-10 | P0 | Offer & transaction UI/review | 07,08,09 | FE1 | 5 | full end-to-end flow |
| BAV-11 | P0 | Conversation/message/uploads/read + socket | 03,05 | BE2 | 5 | FR-09, member/retry test |
| BAV-12 | P0 | Notification service & socket events | 03,08,11 | BE2 | 2 | FR-10, reconnect/history |
| BAV-13 | P0 | Chat/notification UI | 11,12 | FE2 | 4 | 2 browsers realtime |
| BAV-14 | P0 | Admin moderation/report/verification/category/RBAC + audit | 05,06,09 | BE1+BE2 | 4 | FR-12, no own report handling |
| BAV-15 | P0 | Admin portal & verification UI | 05,14 | FE2 | 5 | role guard, private proof |
| BAV-16 | P1 | Community posts/requests/images | 06 | BE2 | 3 | FR-13, exact states |
| BAV-17 | P1 | Community UI | 16 | FE2 | 3 | post/request + lost/found |
| BAV-18 | P1 | Matching algorithm, cache, job | 06,16 | BE2 | 3 | FR-14, fixture rankings |
| BAV-19 | P1 | Match UI + Green Impact analytics | 09,18 | BE1+FE2 | 4 | FR-15, counts physical only |
| BAV-20 | P0 | Security review, critical integration/e2e, load smoke | 03–15 | all | 5 | release acceptance SRS |
| BAV-21 | P0 | Deploy/staging, backup-restore, operational check | 20 | BE1 | 2 | clean migration and smoke |
| BAV-22 | P1 | Demo data, pitch storyline, product metrics | 17–21 | all | 3 | live demo and backup screenshots |
| BAV-23 | P2 | payment/shipping/AI/semantic search | after v1 | TBD | TBD | separate discovery |

## 30-day target
- D1–3: BAV-01/02 start; API contracts, core migration first; Figma layout and FE fixtures.
- D4–7: auth/roles/verification; design marketplace; migrations continue.
- D8–14: marketplace + media, offer/transaction backend, chat backend/FE; test locks early.
- D15–20: transaction UI, moderator/admin, notifications, P0 integration. Freeze changes to core scope by D20.
- D21–24: community and matching, Green Impact if P0 stable; if behind, limit Community to team/study/lost/found UI and matching to wanted/sale + exchange, but retain defined schema/contract and mark deferred functionality.
- D25–27: staging migration, UAT, security & concurrency tests, mobile polish.
- D28–30: production/demo run, backup recording, pitch rehearsal, freeze code except blocker.

Estimates total 85 PD approx; 4 people x 30 calendar days not necessarily 120 productive PD. Track actual capacity; reduce P1 early rather than sacrifice P0 integrity. No simultaneous schema changes without coordination.
## Definition of ready
Issue includes user story, acceptance, API endpoints and rules references, owner, dependency, test cases. FE can use typed fixtures while backend builds. Report progress daily (done/next/blockers) and demo every 5 days.
## Release gates
1. P0 acceptance met, no unresolved critical/high security or consistency defect.
2. Core UAT: register→verify→publish→offer→accept→chat→2 confirm→review and admin moderation.
3. P1 showcase at minimum matching and verified analytics actual values; no claims of unbuilt functionality.
4. Seed only synthetic accounts; reset demo DB before contest; no production defaults or real personal data.
