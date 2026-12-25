# 06 — REST & Realtime API Specification v1.0
Normative API contract, to implement OpenAPI 3 document in repository during setup. This is Markdown specification, not a generated OpenAPI file. Prefix /api/v1 except health. JSON camelCase (DB snake_case). UUID strings for IDs, RFC3339 UTC timestamps, numeric VND <=1e9, status/type UPPERCASE. Content-Type application/json except multipart uploads. Unspecified optional properties omitted/null when meaningful; no raw Sequelize instances.
## 1. Common conventions
Authorization: Bearer access token; refresh cookie only for auth routes. Actor derived server-side. Access keys: G public; A active authenticated; V verified STUDENT; P participant or owner (plus V for new actions, A for existing transaction confirmation/dispute/history); M permissioned Moderator/Admin; D ADMIN. Admin not automatically participant. Public only ACTIVE; nonpublic owner/authorized participant/moderator. 404 resource nonexistent/not visible; 403 permission denied if visibility allowed.
```json
{"data":{"id":"uuid","status":"ACTIVE"}}
```
```json
{"data":[],"meta":{"page":1,"limit":20,"total":0,"totalPages":0}}
```
```json
{"error":{"code":"OFFER_CONFLICT","message":"Vật phẩm không còn khả dụng","details":[],"requestId":"uuid"}}
```
Errors: 400 malformed, 401 unauthorized/expired token, 403 forbidden/unverified/block, 404 not visible, 409 state/duplicate conflict, 413 payload too large, 422 VALIDATION_ERROR with details [field,message], 429 RATE_LIMITED, 500 INTERNAL_ERROR. HTTP 200 GET/PATCH/actions; 201 create; 204 delete/revoke. POST /accept creates tx returning 201 first, 200 idempotent retry; confirm same user returns current transaction. Pagination page>=1, limit 1–100, default 20, deterministic tie id; filters allowlisted. Message history cursor opaque encodes (createdAt,id), newest first; client sorts ascending.
All action mutations return updated resource except 204. List endpoints use shared envelope. Zod reject unknown write fields. In production Swagger restricted to admin/internal.

## 2. Route matrix
### Auth / user
| Method | Path | Access | Request / response |
|---|---|---|---|
| POST | /auth/register | G | email,password,displayName → generic 202; email link sent on valid new account |
| POST | /auth/login | G | email,password → accessToken, expiresIn, user; refresh cookie |
| POST | /auth/refresh | G cookie | rotate → same auth DTO; no token body |
| POST | /auth/logout | G cookie | revoke family, clear cookie → 204 |
| GET | /auth/google/start | G | OAuth state/PKCE → redirect |
| GET | /auth/google/callback | G | code,state → refresh cookie + fixed FE redirect |
| POST | /auth/google/link | A | reauthentication proof, protected state → authorizationUrl; browser navigates; callback links |
| POST | /auth/verify-email | G | token → 200 |
| POST | /auth/resend-verification | A | no body → 202 |
| POST | /auth/forgot-password | G | email → generic 202 |
| POST | /auth/reset-password | G | token,newPassword → 204 |
| GET/PATCH | /users/me | A | profile fields displayName,bio,faculty,cohort,phone; own DTO |
| POST | /users/me/avatar | A | multipart file → updated profile (avatarUrl server assigned only) |
| GET | /users/:id | G | public profile, verification badge and reputation |
| GET | /users/:id/reviews | G | visible reviews paginated |
| GET/POST | /users/me/verifications | A | own history; multipart studentCode,proof → PENDING |
| GET | /users/me/blocks | A | blocked public profiles |
| PUT/DELETE | /users/me/blocks/:userId | A | block/unblock idempotent |
| GET | /users/me/favorites | A | type=listing/post; paginated |

### Marketplace
| Method | Path | Access | Request / response |
|---|---|---|---|
| GET | /categories | G | active category tree |
| GET | /listings | G | q,categoryId,type,condition,minPrice,maxPrice,sort=newest/price_asc/price_desc |
| GET | /listings/mine | A | status,type,page,limit |
| GET | /listings/:id | G/P/M | Listing DTO, public owner, images, preferences |
| POST | /listings | A | ListingWrite → DRAFT |
| PATCH | /listings/:id | P owner | partial ListingWrite; ACTIVE→PENDING; rejects pending offers |
| POST | /listings/:id/images | P owner | multipart file,position 0..5; draft or editable status |
| DELETE | /listings/:id/images/:imageId | P owner | 204; enforce editing rules |
| POST | /listings/:id/publish | V owner | no body → PENDING |
| POST | /listings/:id/close | P owner | reason optional → CLOSED |
| PUT/DELETE | /listings/:id/favorite | A | idempotent save/remove |

ListingWrite: {categoryId,type,title,description,price,condition,exchangePreferences:[{categoryId?,keyword?}]}. title 5–150, desc 10–3000. SALE/GIVEAWAY price required; EXCHANGE price null; WANTED null/positive. condition NEW/LIKE_NEW/GOOD/FAIR/POOR required physical items; WANTED null. Preferences EXCHANGE only, 1–5 on publish. Images max 6. PATCH does not accept owner/status/code/image URL; type cannot change after any offer history. For editing ACTIVE, client first PATCH content then uploads while PENDING; each change requeues moderation, protect against approval races.
Listing DTO: id,code,userId,owner(public summary),categoryId,type,title,description,price,condition,status,publishedAt,createdAt,updatedAt,images:[{id,url,position}],exchangePreferences. Public DTO omit private owner info.

### Offers & transactions
| Method | Path | Access | Request / response |
|---|---|---|---|
| POST | /listings/:id/offers | V | OfferWrite → PENDING |
| GET | /offers | A | direction=received/sent, status, page,limit |
| GET | /offers/:id | P/M | terms, offered items, target |
| POST | /offers/:id/accept | V owner | no body → Transaction DTO |
| POST | /offers/:id/reject | P owner | reason optional → REJECTED |
| POST | /offers/:id/withdraw | P proposer | no body → WITHDRAWN |
| GET | /transactions | A | status,page,limit; participant only |
| GET | /transactions/:id | P/M | offer, items, confirmations, histories |
| POST | /transactions/:id/confirm | P | no body; idempotent |
| POST | /transactions/:id/cancel | P | reason 5–1000 (before any confirmation) |
| POST | /transactions/:id/dispute | P | reason 5–1000 |
| POST | /transactions/:id/reviews | V participant | rating integer 1..5,comment<=1000 → 201 |

OfferWrite: {type,cashAmount,cashDirection,offeredListingIds:UUID[],message?}; expiry server sets 72h. Allowed matrix in 03. Example EXCHANGE:
```json
{"type":"BARTER_WITH_CASH","cashAmount":50000,"cashDirection":"PROPOSER_PAYS_OWNER","offeredListingIds":["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"],"message":"Mình đổi giáo trình và bù 50k."}
```
Response 201:
```json
{"data":{"id":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","code":"OFR-000001","listingId":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","proposerId":"dddddddd-dddd-4ddd-8ddd-dddddddddddd","type":"BARTER_WITH_CASH","cashAmount":50000,"cashDirection":"PROPOSER_PAYS_OWNER","offeredListingIds":["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"],"status":"PENDING","expiresAt":"2027-01-01T07:00:00Z"}}
```
Transaction DTO: id,code,offerId,offer (immutable terms),participants:[public summary],items:[listing summary],status,confirmations:[{userId,createdAt}],history:[{fromStatus,toStatus,actorId,reason,createdAt}],completedAt,createdAt. Meeting via conversation, not separate API. Conflict accept if any target/item unavailable; WANTED reserves target but excluded items.

### Community (P1)
| Method | Path | Access | Request / response |
|---|---|---|---|
| GET | /community/categories | G | active categories |
| GET | /community/posts | G | q,type,categoryId,page,limit |
| GET | /community/posts/mine | A | status,type |
| GET | /community/posts/:id | G/P/M | post, public owner/images |
| POST | /community/posts | A | CommunityWrite → DRAFT |
| PATCH | /community/posts/:id | P owner | partial CommunityWrite |
| POST | /community/posts/:id/images | P owner | multipart file,position |
| DELETE | /community/posts/:id/images/:imageId | P owner | 204 |
| POST | /community/posts/:id/publish | V owner | PENDING |
| POST | /community/posts/:id/close | P owner | CLOSED |
| PUT/DELETE | /community/posts/:id/favorite | A | save/remove |
| POST | /community/posts/:id/requests | V | message 5–1000 → PENDING |
| GET | /community/requests | A | direction=received/sent,status |
| POST | /community/requests/:id/accept | V owner | ACCEPTED |
| POST | /community/requests/:id/reject | P owner | REJECTED |
| POST | /community/requests/:id/withdraw | P requester | WITHDRAWN |

CommunityWrite: {type,categoryId?,title,description}; types in 03, lengths like Listing, images optional, 6 max. Requests closed when post hides/closes; no scheduled expiry unless later change. Return id,postId,requesterId,message,status,createdAt,respondedAt. Accept requires both parties verified, ACTIVE, unblocked and post ACTIVE.

### Messaging, notifications
| Method | Path | Access | Request / response |
|---|---|---|---|
| POST | /conversations | V | userId → create/reuse DIRECT |
| GET | /conversations | A | own list and unread estimate |
| GET | /conversations/:id/messages | P | cursor,limit → data,meta.nextCursor |
| POST | /conversations/:id/messages | V member | multipart (or JSON if no files): clientMessageId,content?,listingId?,files[] ≤3 |
| POST | /conversations/:id/read | P | messageId → update member cursor |
| GET | /messages/:id/attachments/:attachmentId | P/M | authorize → temporary signed URL JSON |
| GET | /notifications | A | unreadOnly,page,limit |
| PATCH | /notifications/:id/read | A owner | mark read |
| POST | /notifications/read-all | A | mark all own |

Conversation DTO id,members,latestMessage?,unreadCount. Message DTO id,conversationId,senderId,clientMessageId,content,listingId,attachments:[{id}],createdAt. Duplicate clientMessageId same sender+payload returns old DTO; mismatched payload 409. For attachments retry avoid storing duplicate; signed access requested individually. Notification DTO id,type,payload,readAt,createdAt.

### Matching, analytics
| Method | Path | Access | Request / response |
|---|---|---|---|
| GET | /matches | V | sourceType=listing/post, sourceId optional, limit<=10, rows owned sources only |
| POST | /matches/refresh | V | sourceType,sourceId → compute current source; rate limit |
| POST | /matches/:id/dismiss | V source owner | 204 |
| GET | /analytics/green-impact | G | from,to optional, public aggregate only |
| GET | /admin/analytics | D | from,to → user/listing/transaction/moderation aggregates |
Match DTO id,sourceType,sourceId,targetId,score,explanation,algoVersion; only show current eligible pair >=60. Analytics interval half-open UTC [from,to), defaults entire history for public aggregate. Return completedTransactions,reusedItems,byOfferType; no fake data.

### Reports/admin
| Method | Path | Access | Request / response |
|---|---|---|---|
| POST | /reports | V | targetType(USER/LISTING/POST/TRANSACTION/MESSAGE),targetId,reason → OPEN |
| GET | /reports/mine | A | own reports, no internal notes |
| GET | /admin/reports | M | status,assignedTo |
| GET | /admin/reports/:id | M | report + minimum evidence |
| POST | /admin/reports/:id/assign | D | moderatorId → IN_REVIEW |
| POST | /admin/reports/:id/resolve | M assigned or D | action,reason,targetId? → RESOLVED/DISMISSED; action allowlist per 03 |
| GET | /admin/verifications | M | status |
| GET | /admin/verifications/:id/proof | M | signed short-lived URL |
| POST | /admin/verifications/:id/decision | M | decision APPROVED/REJECTED/REVOKED,reason |
| GET | /admin/users | M | status,q |
| POST | /admin/users/:id/status | D | status ACTIVE/SUSPENDED,reason |
| GET | /admin/listings | M | status,type |
| POST | /admin/listings/:id/moderate | M | action APPROVE/REJECT/HIDE/RESTORE,reason |
| GET | /admin/community/posts | M | status,type |
| POST | /admin/community/posts/:id/moderate | M | action APPROVE/REJECT/HIDE/RESTORE,reason |
| GET | /admin/transactions | M | status |
| POST | /admin/transactions/:id/resolve-dispute | M | resolution ACTIVE/CANCELLED/COMPLETED,reason |
| POST | /admin/reviews/:id/hide | M | reason → hidden |
| GET/POST | /admin/categories | D | list/create name,slug,parentId?,isActive |
| PATCH | /admin/categories/:id | D | partial category; no cyclic parents |
| GET/POST | /admin/community/categories | D | list/create name,slug,isActive |
| PATCH | /admin/community/categories/:id | D | partial |
| GET | /admin/roles | D | role + permission names |
| GET | /admin/permissions | D | permission catalog |
| PUT | /admin/roles/:id/permissions | D | permissionIds[]; preserve protected admin permission set |
| PUT | /admin/users/:id/roles | D | roleIds[]; preserve last active ADMIN |
| GET | /admin/audit-logs | D | action,actorId,from,to,pagination |

Built-in roles fixed, no arbitrary CRUD in v1; moderator actions require relevant permission; only admin can directly suspend user, moderator escalates report to admin. Restore hidden content permits owner edit by moving to DRAFT, not ACTIVE. Report resolve mutation dispatches same domain service with audit, no generic status setter. Admin verify APPROVED/REJECTED from PENDING, REVOKED from APPROVED. All sensitive actions require reason.
## 3. Socket.IO contract
Namespace default; handshake auth:{accessToken}; user room auto from JWT. Client emits chat:join {conversationId}, chat:leave {conversationId} with ack {ok,error?}; optional chat:typing {conversationId,isTyping}. No message writes via socket. Server emits to authorized users only:
| Event | Payload |
|---|---|
| message:new | MessageDTO |
| message:read | conversationId,userId,lastReadAt |
| notification:new | NotificationDTO |
| listing:updated | listingId,status |
| offer:updated | offerId,status |
| transaction:updated | transactionId,status |
| community:request-updated | requestId,status |
| chat:typing | conversationId,userId,isTyping |
| auth:expired | code |
REST mutation then commit then emit. Clients dedupe by id, invalidate TanStack Query keys, reconnect fetch REST. Rate limit join/typing; revalidate memberships and block. No proof URLs or secrets in events.

## 4. Health
GET /health/live → 200 {"status":"ok"}; GET /health/ready DB check → 200 or 503, no private diagnostics.
