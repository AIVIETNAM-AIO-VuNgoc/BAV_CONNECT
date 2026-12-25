# 07 — UI/UX Guidelines v1.0
## 1. Visual concept
Trẻ trung, đáng tin, campus-friendly; ưu tiên sản phẩm, nhu cầu và CTA. Không sao chép giao diện marketplace khác. Logo/brand BAV Connect tự thiết kế, chưa dùng nhận diện chính thức trường khi chưa có quyền.
| Token | Value | Role |
|---|---|---|
| Primary | #153E75 | Header, primary buttons |
| Secondary | #2563EB | Links/active |
| Accent | #F59E0B | Highlight, text dark |
| Background | #F8FAFC | Page |
| Surface | #FFFFFF | Cards |
| Text | #172033 | Body |
| Muted | #475569 | Secondary text |
| Success | #15803D | Verified/complete |
| Danger | #B91C1C | Destructive/error |
Font: Be Vietnam Pro (nếu có asset/license) hoặc system sans, fallback hỗ trợ tiếng Việt. Body 14–16px, headings 20–32px; spacing 4/8/12/16/24/32; radius 8–12; focus ring. Kiểm tra contrast WCAG AA (mục tiêu 4.5:1 text thường), không chỉ dùng màu biểu thị trạng thái.
## 2. Navigation & layouts
Desktop top navigation logo, Marketplace, Community, Matches (verified), search, messages, notifications, profile, CTA "Đăng bài"; mobile bottom nav Home/Marketplace/Đăng bài/Tin nhắn/Tôi, community/matches accessible trong menu. Container max 1280px, marketplace grid 1/2/3/4 cột theo width, no horizontal overflow 360px. Admin sidebar desktop, drawer mobile.
| Page | Route | Content/actions |
|---|---|---|
| Home | / | Hero search, categories, latest listings, Community, real Green Impact |
| Login/register | /login, /register | email/pass, Google, validation, reset links |
| Verify/reset | /verify-email, /forgot-password, /reset-password | token flow; expired retry |
| Marketplace | /marketplace | tabs type, filter/search/sort/pagination, favorite |
| Listing detail | /marketplace/[id] | gallery, owner badge, price/condition/status, appropriate offer CTA, chat/report |
| Listing form | /listings/create, /listings/[id]/edit | adaptive fields by type, upload progress, save draft/publish |
| My listings | /my-listings | DRAFT/PENDING/etc tabs, edit/close, moderation reason |
| Offers | /offers | sent/received, item/cash direction, expiry, accept/reject/withdraw |
| Transaction | /transactions, /transactions/[id] | agreed terms, participant confirmations, chat, cancel/dispute with reason, review after complete |
| Community | /community, /community/[id] | type tabs, requests, lost/found privacy notice |
| Community form | /community/create, /community/[id]/edit | type, topic, text, images, draft/publish |
| My community | /my-community | posts + requests sent/received |
| Matches | /matches | source selector, target cards, score reason, dismiss |
| Chat | /messages, /messages/[id] | conversation list, message history, item reference, private images, send/retry/read |
| Notifications | /notifications | unread/read filter, mark all |
| Favorites | /favorites | listing/post tabs |
| Profile | /profile, /users/[id] | own edit vs public view, rating, verification |
| Settings | /settings | verification request/history, block, OAuth link, logout |
| Admin | /admin | totals, charts based on actual data |
| Admin sections | /admin/users, /admin/roles, /admin/permissions, /admin/categories, /admin/listings, /admin/community, /admin/transactions, /admin/reports, /admin/verifications, /admin/audit-logs | table, filter, detail drawer, reason dialogs, permission-aware actions |
Guest sees public pages; action prompts login preserving safe relative return URL. Unverified user sees explicit verification CTA rather than inaccessible button. Route guard improves UX only, backend is source of truth.

## 3. Components & interactions
- ListingCard: photo or neutral empty placeholder, category/type label, title 2 lines, price VND or "Trao đổi"/"Miễn phí"/"Cần tìm"; condition, owner name/badge, favorite. No fake rating/popularity.
- OfferDialog: distinct payer labels (Bạn trả thêm / Người đăng trả thêm), select own ACTIVE items by permitted type; display total cash and both item groups; warn irreversible after accept; handle 409 by refreshing.
- TransactionStepper: ACTIVE/DISPUTED/COMPLETED/CANCELLED; confirm with summary; show which party confirmed, prevent double-click, no premature success until API.
- Verification: proof upload private; show status/reason to owner only; no student code public.
- Chat: optimistic pending bubble keyed clientMessageId, replace with persisted response; errors retry same key; scroll latest on new local send, preserve position older load; block state disables input.
- Admin: status badge text, reason required for moderation, confirmation on suspend/dispute; mask private data, audit link.
- MatchCard: score + why (category/keyword/budget), CTA open listing/post and dismiss, never represent as guaranteed match.
- States for every async page: skeleton loading, empty with actionable CTA, error with retry, 401 login, 403 explanation, 404 not found/hidden, offline reconnect. Debounce search ~300ms; filter in URL; avoid layout shift; prevent duplicate submits.
## 4. UX copy/status
| Status | Vietnamese |
|---|---|
| DRAFT/PENDING | Bản nháp / Chờ duyệt (offer/request: Chờ phản hồi) |
| ACTIVE/RESERVED | Đang hiển thị (transaction: Đang giao dịch) / Đã giữ chỗ |
| REJECTED/HIDDEN/CLOSED | Bị từ chối / Đã ẩn / Đã đóng |
| ACCEPTED/WITHDRAWN/EXPIRED | Đã chấp nhận / Đã thu hồi / Hết hạn |
| COMPLETED/CANCELLED/DISPUTED | Hoàn thành / Đã hủy / Có tranh chấp |
| APPROVED/REVOKED/SUSPENDED | Đã xác minh / Đã thu hồi xác minh / Bị khóa |
| OPEN/IN_REVIEW/RESOLVED/DISMISSED | Mới / Đang xử lý / Đã giải quyết / Bác bỏ |
Price formatting Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}); timestamp local display, actual storage UTC. Dialog focus trap, Escape (noncritical), accessible name, error inline linked fields, minimum target 44px touch. Test widths 360, 768, 1440; keyboard and reduced motion.

## 5. Demo storyboard
Home → login A → exchange listing & match → offer B → accept A → message → confirm A/B → review → dashboard actual increment. Separate admin moderation scenario. Prepare demo identities, avoid real student data. Illustrations/images licensed or original, not scraped proprietary UI.
