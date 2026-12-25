# 03 — Business Rules v1.0
Nguồn chuẩn cho chuyển trạng thái và invariant. Actor phải ACTIVE trừ login/verification phù hợp; mọi ownership kiểm tra server-side.

## Accounts & permissions
| ID | Rule |
|---|---|
| AUTH-01 | Email trim/lowercase, unique; password bcrypt, tối thiểu 12 ký tự và tối đa 72 bytes UTF-8; không log. |
| AUTH-02 | OAuth (Google sub unique) xác minh issuer/audience/expiry/state/PKCE; không auto-link tài khoản qua email; liên kết chỉ khi đã đăng nhập và xác thực lại. Google verified email có thể ghi email_verified_at cho email trùng chính xác, không xác minh sinh viên. |
| AUTH-03 | ACTIVE/SUSPENDED; suspend thu hồi refresh sessions và ngắt socket; tất cả write check trạng thái. |
| AUTH-04 | Verified = email_verified_at != null + có student_verifications APPROVED; chỉ verified được publish, offer, chat, request, review. Draft và favorites cho student ACTIVE. |
| AUTH-05 | Refresh token opaque hash, rotate atomic; replay revoke token family; logout revoke family. Email/reset token one-time hash + expiry; reset revoke sessions. |
| AUTH-06 | Default STUDENT; ADMIN cấp/thu hồi role; không được xóa role/permission hệ thống; luôn còn ít nhất 1 active ADMIN. Moderator không tự duyệt xác minh của mình. Role catalog là fixed; admin chỉ thay membership và permission mapping, không tạo/xóa role trong v1. |
| USR-01 | Private student code, email, phone, proof; public profile chỉ display name/avatar/bio/rating và badge. |
| USR-02 | Block hai chiều về tương tác mới: chat/offer/request/matching. Không cản xác nhận/dispute transaction đang tồn tại. |

## Listing
| ID | Rule |
|---|---|
| LST-01 | Chủ bài tạo/sửa draft, publish, close; moderator approve/reject/hide. Không hard-delete vật phẩm có lịch sử. |
| LST-02 | SALE price >0; GIVEAWAY price=0; EXCHANGE price NULL; WANTED budget price NULL hoặc >0. VND số nguyên, không dùng float. |
| LST-03 | Category active, title 5–150, description 10–3000, tối đa 6 ảnh; SALE/EXCHANGE/GIVEAWAY ≥1 ảnh khi publish; WANTED ảnh optional. condition bắt buộc vật phẩm vật lý, NULL WANTED. |
| LST-04 | EXCHANGE có 1–5 exchange preferences (category hoặc keyword), các loại khác không có. |
| LST-05 | Không self-offer; chỉ ACTIVE được tạo offer; RESERVED/COMPLETED không sửa điều khoản. |
| LST-06 | Mỗi listing là một đơn vị giao dịch; WANTED là nhu cầu, không phải vật phẩm vật lý. |
| LST-07 | Khi sửa ACTIVE content/price/image/preference, chuyển lại PENDING, reject pending offers liên quan trong cùng transaction. Category deactivate không tự xóa lịch sử; chặn publish mới. |
| LST-08 | CLOSED là terminal; REJECTED sửa về DRAFT và submit lại; HIDDEN chỉ moderator restore về DRAFT hoặc owner close. Khi RESERVED, report có thể chuyển transaction DISPUTED thay vì hide listing. |
| LST-09 | Bài công khai chỉ ACTIVE, detail của trạng thái khác dành cho chủ, participant liên quan hoặc moderator theo quyền. |

| From | To | Actor / guard |
|---|---|---|
| DRAFT | PENDING, CLOSED | owner; validate |
| PENDING | ACTIVE, REJECTED, CLOSED | moderator approve/reject; owner close |
| REJECTED | DRAFT, CLOSED | owner |
| HIDDEN | DRAFT, CLOSED | moderator restore→DRAFT; owner close |
| ACTIVE | PENDING, RESERVED, CLOSED, HIDDEN | owner edit/close, system accept, moderator hide |
| RESERVED | ACTIVE, COMPLETED | system transaction cancel/complete |
| COMPLETED | — | terminal |
| CLOSED | — | terminal |

## Offer & barter
| Target listing | Allowed offer | Physical items | Cash semantics |
|---|---|---|---|
| SALE | PURCHASE | target only | proposer pays owner >0 |
| WANTED | PURCHASE | exactly 1 offered SALE listing owned by proposer | owner pays proposer >0 |
| EXCHANGE | BARTER | target + 1–3 offered SALE/EXCHANGE listings | cash=0, direction NONE |
| EXCHANGE | BARTER_WITH_CASH | target + 1–3 offered SALE/EXCHANGE | cash>0, either PROPOSER_PAYS_OWNER or OWNER_PAYS_PROPOSER |
| GIVEAWAY | CLAIM | target only | cash=0 NONE |

- OFR-01: offer immutable after create; counteroffer in MVP means proposer creates revised offer after discussing via chat; withdraw old pending offer first. Owner can reject or ask for revised offer, cannot mutate proposal. Default expiry 72h, check expiry on accept even if job delayed.
- OFR-02: listing type immutable sau offer đầu tiên. all offered items owned by proposer, distinct, ACTIVE, not target; both parties verified and unblocked. Target owner decides accept/reject; proposer withdraw. One pending offer per proposer/target; recreate after terminal.
- OFR-03: status PENDING → ACCEPTED, REJECTED, WITHDRAWN, EXPIRED only; terminal immutable. New offer notifications after commit.
- OFR-04: accept must reserve target (including WANTED) and all offered physical listings, reject every competing pending offer referencing reserved listings (as target or offered item), persist status and transaction atomically. No later reactivation of rejected offers; users may submit new offer if item returns ACTIVE.

## Transaction
- TXN-01: accept creates exactly one transaction per offer, unique offer_id; participant identities derived from offer proposer and target owner (listing owner immutable). transaction_items store physical listing membership only; WANTED retained through offer target.
- TXN-02: Lock all affected listing rows by ascending UUID, then target offer; re-read status/clock/ownership, verify item availability; DB transaction includes reservations, offer updates, transaction, status history and notifications. Offer creation/edit/cancel/close obey same listing-first lock discipline. Retry deadlock/serialization errors bounded; no external I/O inside transaction.
- TXN-03: ACTIVE → COMPLETED only after both distinct participants confirm; confirmations unique transaction/user. Confirm idempotent; completed cannot cancel. Lock participant listings then transaction row before confirming/cancel/dispute. Last confirmation updates all RESERVED listings including WANTED to COMPLETED and history.
- TXN-04: Either participant may cancel ACTIVE before any confirmation, reason required; after a confirmation, use dispute. Moderator resolves DISPUTED → ACTIVE (clear confirmations and require reconfirmation), CANCELLED (release), or COMPLETED only with both confirmations already recorded; never invent confirmation. Cancellation releases RESERVED listings to ACTIVE, including WANTED, unless item is unsafe: moderator may hide released listing in same transaction.
- TXN-05: ACTIVE → DISPUTED by participant or moderator, reason required; keep reserved until resolution. CANCELLED/COMPLETED terminal.
- TXN-06: Meet/pickup negotiated via chat; no payment processing, shipping or guarantee. Transaction records agreed cash from immutable offer. Do not include cash amount twice in transaction.
- TXN-07: Review only COMPLETED participants; unique (transaction_id, reviewer_id), target derived opposite participant, score 1–5; immutable except moderator hide.

## Community
- COM-01: types STUDY, TEAM, ROOMMATE, SKILL, EVENT, LOST, FOUND, OTHER. Same publish states as listing except RESERVED/COMPLETED; CLOSED terminal. Editing ACTIVE requeues PENDING and rejects pending requests.
- COM-02: verified nonowner and unblocked pair can request ACTIVE post; one PENDING per requester/post, owner accepts/rejects; requester withdraws. PENDING → ACCEPTED/REJECTED/WITHDRAWN/EXPIRED. Owner can accept multiple; close/hide expires pending. Accepted request allows conversation, not transaction.
- COM-03: Lost/found do not publish proof-of-ownership details or personal documents; verify privately.

## Messaging, notifications, reports
- MSG-01: DIRECT conversation unique unordered pair (canonical member ordering), both members verified for new conversations/messages; members may fetch old history even if blocked. New messages blocked if either has blocked the other; transaction confirmations remain.
- MSG-02: content text ≤2000 chars or image or listing reference, at least one; attachments max 3 images; no arbitrary file types. Idempotent client_message_id scoped to sender. Read cursor only own conversation membership; monotonic, not past latest message.
- NTF-01: persist user-specific notification within business DB transaction, then best-effort socket event; REST is source of truth. Own notifications only; dedupe event key.
- MOD-01: report targets exactly one user/listing/community post/transaction/message; reporter must have access. OPEN→IN_REVIEW→RESOLVED/DISMISSED; terminal. Verified reporter, reason mandatory. Moderator cannot handle own reports; admin assigns.
- MOD-02: SUSPEND_USER chỉ ADMIN; moderator chuyển report cho admin nếu cần. Actions include HIDE_LISTING, HIDE_POST, SUSPEND_USER, RESOLVE_DISPUTE, HIDE_REVIEW, RESTORE_LISTING, RESTORE_POST, DISMISS, APPROVE/REJECT; authorization, reason, actor, timestamp, audit. No hard deletion of business history; do not expose report evidence publicly.
- MOD-03: prohibited contents policy proposed: scams, unsafe/illegal goods, stolen property, harassment, personal data, unauthorized copyrighted material; validate actual policy before pilot.

## Smart Matching & Analytics
- MAT-01: candidate only ACTIVE, distinct users verified/unblocked. WANTED↔SALE/GIVEAWAY (GIVEAWAY suggestion only, transaction targets giveaway); EXCHANGE↔EXCHANGE reciprocal preferences; LOST↔FOUND; TEAM/STUDY/SKILL/ROOMMATE/EVENT same type and complementary text. No auto-offer.
- MAT-02: score 0–100, market weights text 40%, category 25%, need 20%, price 10%, recency 5%; no price for exchange/community → renormalize applicable weights. Community no category → renormalize as well. Need hard gate for complementary types, recency max(0,1-ageDays/30). Text trigram similarity 0–1; reciprocal exchange average min of both preference matches, require each direction matches category or text >=0.3. Price score 1 if within WANTED budget, else budget/price; absent budget omit; giveaway 1. >=60 show, >=80 notify once per pair unless dismissed; top 10. Weights/thresholds provisional, tune from pilot.
- MAT-03: matching_results cache recomputed job + on demand, stale if inactive/blocked; persist explanation and algo_version, no personal sensitive data. Dismiss stored per directed source pair.
- ANL-01: items reused = count transaction_items join transactions COMPLETED and completed_at in UTC interval; no WANTED. Transaction type from offer. Rating average visible reviews; completion rate completed/(completed+cancelled), zero denominator display N/A. No fabricated environmental estimates.
