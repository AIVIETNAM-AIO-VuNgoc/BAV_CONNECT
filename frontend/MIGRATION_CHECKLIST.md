# Đối chiếu migration V59

Bản gốc ở `_legacy_prototype/`. Mỗi mục chỉ được đánh dấu sau khi đối chiếu trên desktop và mobile. Danh mục bên dưới được quét từ toàn bộ HTML/CSS/JS gốc.

## Tiến độ

- [x] Đọc đầy đủ README, HANDOFF và thiết kế CSDL V59.
- [x] Lưu nguyên bản prototype và tài nguyên.
- [x] Thống kê các hàm, hành động, form, modal và CSS.
- [ ] Hoàn tất chuyển template và event DOM sang React state/JSX.
- [ ] Đối chiếu ảnh và luồng desktop/mobile toàn bộ.

## Ma trận nghiệm thu

Ghi nhận kiểm tra ngày 30/12/2026

- [x] Typecheck và production build chạy thành công.
- [x] Smoke test desktop trang chủ và hash Marketplace.
- [x] Lọc Trao đổi trả về 3 vật phẩm.
- [x] Modal Xem nhanh mở và đóng bằng Escape.
- [x] Nút theme chuyển LIGHT/DARK.
- [x] Quan sát Marketplace ở viewport 390 × 844.
- [ ] Đối chiếu ảnh giữa hai bản ở cùng dữ liệu/theme/viewport.
- [ ] SYSTEM theme hoàn chỉnh, prototype có nút LIGHT/DARK.
- [ ] Mọi feature chuyển sang TSX và React state, thay parser/event DOM chuyển tiếp.
- [ ] Mọi dữ liệu demo qua service có kiểu V59.

Các smoke test trên bao phủ một phần ma trận bên dưới.

| Feature | Luồng bắt buộc | Desktop | Mobile |
| --- | --- | --- | --- |
| Điều hướng | Hash, back/forward, menu, tìm kiếm Ctrl K, dock, khôi phục scroll | [ ] | [ ] |
| Theme | Đổi light/dark, transition, reduced motion, lưu lựa chọn | [ ] | [ ] |
| Auth | Đăng nhập/đăng ký, hiện mật khẩu, nhớ phiên, OTP, quên/reset mật khẩu, Google demo, trở về thao tác đang làm | [ ] | [ ] |
| Hồ sơ | 6 avatar pixel, upload, avatar_x/y, cover_x/y, xem phóng to, hủy/lưu, đồng bộ avatar | [ ] | [ ] |
| Bảng tin | Lọc, đăng/sửa/xóa bài, thích, bookmark, bình luận/reply/like, chia sẻ, xem hồ sơ, chặn | [ ] | [ ] |
| Marketplace | Lọc và debounce, giá/sort/grid/list, phân trang, chi tiết, quick view, gallery, lưu/hoàn tác | [ ] | [ ] |
| Đăng vật phẩm | 3 bước, draft, ảnh bắt buộc SALE/EXCHANGE, kéo thả 5 ảnh, ảnh bìa, validation, trạng thái upload | [ ] | [ ] |
| Nhóm | Tìm/lọc, tạo/tham gia/rời, danh sách thành viên, chuyển hội thoại | [ ] | [ ] |
| Chat | Direct/group, popup/mobile, tìm tin, trả lời, sticker, ảnh/file/voice, draft, typing, chặn | [ ] | [ ] |
| Giao dịch | Đề nghị, chọn vật phẩm, chấp nhận/giữ chỗ, xác nhận hai bên, timeline, lọc, review | [ ] | [ ] |
| Thông báo | Popup/page, loại, chưa đọc, đọc hết, đích điều hướng | [ ] | [ ] |
| Admin | 12 tab, search/filter/sort/pagination, drawer, bulk select, confirm, hậu kiểm, categories/settings/audit | [ ] | [ ] |
| Giới thiệu | Cuộn cảnh, màn thiết bị, bật/tắt âm thanh gốc, rời trang dừng audio/observer | [ ] | [ ] |
| Điều khoản | Mục lục, scroll, trạng thái active, trở về | [ ] | [ ] |
| Phản hồi | Empty, skeleton, toast, undo, offline, 403/404/500, focus/Escape | [ ] | [ ] |

## Kiểm kê nguồn

### about.css

Tokens — --story-bg, --story-muted, --frame, --device-accent

Keyframes — story-power, story-flash, story-ting, story-zoom, story-source, story-arrive, story-arrive-left, story-packet, story-signal, world-power-flash, app-ready

Responsive — (max-width:650px) | (max-height:480px) | (prefers-reduced-motion:reduce) | (max-height:550px) and (min-width:651px)

### about.js

Hàm và luồng

- [ ] `mark`
- [ ] `screen`
- [ ] `createLayout`
- [ ] `phoneIntro`
- [ ] `device`
- [ ] `worldHtml`
- [ ] `aboutPage`
- [ ] `cameraFor`
- [ ] `resetEffects`
- [ ] `captureApp`
- [ ] `clearApp`
- [ ] `animateApp`
- [ ] `powerFlash`
- [ ] `sampleTransition`
- [ ] `settle`
- [ ] `pathAt`
- [ ] `projectPoint`
- [ ] `wifiGlyph`
- [ ] `drawWorld`
- [ ] `arrangeMode`
- [ ] `setControls`
- [ ] `soundIcon`
- [ ] `updateSoundButton`
- [ ] `prepareAudioGraph`
- [ ] `setEffectsEnabled`
- [ ] `releaseMusic`
- [ ] `fade`
- [ ] `sound`
- [ ] `tick`
- [ ] `advance`
- [ ] `sizeViewport`
- [ ] `unmountAbout`
- [ ] `mountAbout`
- [ ] `tick`
- [ ] `startMusic`

Hành động và trạng thái

- [ ] `home`

Form và trường nhập


### admin.css

Tokens — --ac-bg, --ac-panel, --ac-border, --ac-text, --ac-muted, --ac-hover, --ac-accent, --ac-blue

Keyframes — acfade, acslide, acmodal, acshine

Responsive — (max-width:1050px) | (max-width:760px) | (prefers-reduced-motion:reduce)

### admin.js

Hàm và luồng

- [ ] `initAdmin`
- [ ] `renderAdmin`
- [ ] `chart`
- [ ] `dashboard`
- [ ] `menuItems`
- [ ] `tableContent`
- [ ] `table`
- [ ] `settings`
- [ ] `log`
- [ ] `categoryForm`
- [ ] `actionButtons`
- [ ] `drawer`
- [ ] `positionMenu`
- [ ] `paint`
- [ ] `refresh`
- [ ] `closeModal`
- [ ] `openDetail`
- [ ] `validateAction`
- [ ] `apply`

Hành động và trạng thái

- [ ] `report:`
- [ ] `nav:`
- [ ] `row-action:`
- [ ] `menu:`
- [ ] `prev`
- [ ] `next`
- [ ] `close`
- [ ] `home`
- [ ] `logout`
- [ ] `toggle-nav`
- [ ] `theme`
- [ ] `detail:`

Form và trường nhập

- [ ] `ac-settings`
- [ ] `ac-category-form`
- [ ] `ac-reason`
- [ ] `ac-duration`

### app.js

Hàm và luồng

- [ ] `seedDemoAccount`
- [ ] `visibleOffers`
- [ ] `groupAvatar`
- [ ] `groupLabel`
- [ ] `canOpen`
- [ ] `selectConversation`
- [ ] `openGroup`
- [ ] `joinGroup`
- [ ] `newGroup`
- [ ] `groupInfo`
- [ ] `leaveGroup`
- [ ] `doLeave`
- [ ] `toast`
- [ ] `error`
- [ ] `switchTheme`
- [ ] `recordSearch`
- [ ] `storeMarketFilters`
- [ ] `restoreMarketFilters`
- [ ] `resetFilters`
- [ ] `setRoute`
- [ ] `go`
- [ ] `isSuspended`
- [ ] `requireUser`
- [ ] `loginDialog`
- [ ] `authNavigate`
- [ ] `authExit`
- [ ] `authSuccess`
- [ ] `deriveDemoPassword`
- [ ] `makeDemoVerifier`
- [ ] `verifyDemoPassword`
- [ ] `storeDemoVerifier`
- [ ] `changePassword`
- [ ] `otpDialog`
- [ ] `authContent`
- [ ] `authPage`
- [ ] `showDialog`
- [ ] `button`
- [ ] `iconButton`
- [ ] `pushPin`
- [ ] `favoritePin`
- [ ] `favoriteButton`
- [ ] `refreshFavoriteUI`
- [ ] `pegCard`
- [ ] `pegProducts`
- [ ] `communityCards`
- [ ] `filteredGroups`
- [ ] `communityRows`
- [ ] `selectCommunity`
- [ ] `communityPane`
- [ ] `communityPage`
- [ ] `section`
- [ ] `head`
- [ ] `stat`
- [ ] `home`
- [ ] `marketItems`
- [ ] `filterFields`
- [ ] `chips`
- [ ] `marketResults`
- [ ] `updateMarketResults`
- [ ] `market`
- [ ] `gallery`
- [ ] `detail`
- [ ] `quickView`
- [ ] `offerTimeline`
- [ ] `offerState`
- [ ] `receiptDate`
- [ ] `receiptRow`
- [ ] `receiptActions`
- [ ] `receiptCard`
- [ ] `tradeProduct`
- [ ] `filteredOffers`
- [ ] `tradeTabs`
- [ ] `tradeHasFilters`
- [ ] `tradeResults`
- [ ] `offerCards`
- [ ] `updateTradeResults`
- [ ] `resetTrades`
- [ ] `offers`
- [ ] `statusName`
- [ ] `badges`
- [ ] `phoneIcon`
- [ ] `phoneAction`
- [ ] `profileCoverImage`
- [ ] `profilePhoneFrame`
- [ ] `profilePhone`
- [ ] `ownProducts`
- [ ] `filteredOwnProducts`
- [ ] `ownTabs`
- [ ] `ownHasFilters`
- [ ] `ownResults`
- [ ] `ownBoard`
- [ ] `updateOwnResults`
- [ ] `resetOwn`
- [ ] `savedProducts`
- [ ] `filteredSavedProducts`
- [ ] `savedTabs`
- [ ] `savedHasFilters`
- [ ] `savedResults`
- [ ] `savedBoard`
- [ ] `updateSavedResults`
- [ ] `resetSaved`
- [ ] `dashboard`
- [ ] `matches`
- [ ] `contactMessages`
- [ ] `postReplyKey`
- [ ] `postReplySnapshot`
- [ ] `postReplyCard`
- [ ] `conversationPreview`
- [ ] `conversationList`
- [ ] `contactOnline`
- [ ] `presence`
- [ ] `conversationRows`
- [ ] `messageHTML`
- [ ] `messageKey`
- [ ] `sendMessage`
- [ ] `messageRow`
- [ ] `chatTools`
- [ ] `chatPane`
- [ ] `messages`
- [ ] `quickAvatar`
- [ ] `quickRows`
- [ ] `floatingChat`
- [ ] `footer`
- [ ] `marketNav`
- [ ] `bindMarketNav`
- [ ] `closeMarketNav`
- [ ] `marketNavAction`
- [ ] `render`
- [ ] `renderPage`
- [ ] `startVoice`
- [ ] `cancelRecording`
- [ ] `newListing`
- [ ] `photoRequirement`
- [ ] `showPhotoError`
- [ ] `uploadPanel`
- [ ] `readListingImage`
- [ ] `addListingFiles`
- [ ] `bindListingUpload`
- [ ] `listingModal`
- [ ] `editListing`
- [ ] `showForm`
- [ ] `sync`
- [ ] `typeFields`
- [ ] `paintImages`
- [ ] `showPreview`
- [ ] `blockedEditText`
- [ ] `clearDraft`
- [ ] `newOffer`
- [ ] `normalize`
- [ ] `initNotices`
- [ ] `pushNotice`
- [ ] `myNotices`
- [ ] `unreadCount`
- [ ] `noticeRows`
- [ ] `noticePopup`
- [ ] `mobileMore`
- [ ] `accountPopup`
- [ ] `globalSearch`
- [ ] `setupReveal`
- [ ] `updateBackTop`
- [ ] `celebrate`
- [ ] `viewProfileImage`
- [ ] `editProfile`
- [ ] `applyFilterFields`
- [ ] `handleUX`
- [ ] `syncMobileViewport`
- [ ] `syncNetwork`
- [ ] `hideTooltip`
- [ ] `showTooltip`

Hành động và trạng thái

- [ ] `undo`
- [ ] `dismiss-toast`
- [ ] `auth-password:`
- [ ] `auth-go:demo-access`
- [ ] `auth-home`
- [ ] `auth-pause`
- [ ] `auth-theme`
- [ ] `fav:`
- [ ] `detail:`
- [ ] `quick:`
- [ ] `social-listing-edit:l-`
- [ ] `group-info:`
- [ ] `community-select:`
- [ ] `community-back`
- [ ] `pause-hero`
- [ ] `market-collapse`
- [ ] `zoom:`
- [ ] `gallery:`
- [ ] `trade-state:`
- [ ] `trade-reset`
- [ ] `profile-image:cover:`
- [ ] `profile-image:avatar:`
- [ ] `dash-filter:`
- [ ] `own-reset`
- [ ] `saved-status:`
- [ ] `saved-reset`
- [ ] `post/`
- [ ] `cancel-post-reply`
- [ ] `contact:`
- [ ] `chat-zoom:`
- [ ] `reply:`
- [ ] `react:`
- [ ] `sticker:`
- [ ] `record-start`
- [ ] `record-stop`
- [ ] `record-cancel`
- [ ] `send-product:`
- [ ] `toggle-chat-search`
- [ ] `cancel-reply`
- [ ] `chat-plus`
- [ ] `quick-contact:`
- [ ] `open-chat`
- [ ] `quick-back`
- [ ] `minimize-chat`
- [ ] `quick-expand`
- [ ] `close-chat`
- [ ] `marketplace`
- [ ] `home`
- [ ] `theme`
- [ ] `account-menu`
- [ ] `reset`
- [ ] `back-top`
- [ ] `global-search`
- [ ] `remove-listing-photo:`
- [ ] `cover-listing-photo:`
- [ ] `notice-open:`
- [ ] `mobile-more`
- [ ] `global-product:`
- [ ] `global-person:`
- [ ] `global-post:`
- [ ] `close`
- [ ] `offline`
- [ ] `market-nav-type`
- [ ] `market-nav-cat`
- [ ] `market-nav-condition`
- [ ] `market-nav-price`
- [ ] `market-nav-sort`
- [ ] `trade-state`
- [ ] `new-group`
- [ ] `group-info`
- [ ] `leave-group`
- [ ] `confirm-leave`
- [ ] `group-filter`
- [ ] `community-select`
- [ ] `conversation-filter`
- [ ] `chat-back`
- [ ] `quick-contact`
- [ ] `reply`
- [ ] `react`
- [ ] `react-set`
- [ ] `chat-zoom`
- [ ] `cancel-image`
- [ ] `send-image`
- [ ] `chat-product`
- [ ] `send-product`
- [ ] `search-history`
- [ ] `global-product`
- [ ] `global-all`
- [ ] `global-person`
- [ ] `contact-person`
- [ ] `global-post`
- [ ] `notice-menu`
- [ ] `retry-page`
- [ ] `retry-network`
- [ ] `notice-filter`
- [ ] `read-notices`
- [ ] `notice-open`
- [ ] `mobile-filter`
- [ ] `category`
- [ ] `apply-filters`
- [ ] `clear-filters`
- [ ] `clear-query`
- [ ] `clear-condition`
- [ ] `clear-price`
- [ ] `view`
- [ ] `load-more`
- [ ] `back-market`
- [ ] `quick`
- [ ] `quick-detail`
- [ ] `gallery`
- [ ] `zoom`
- [ ] `share`
- [ ] `report`
- [ ] `dash-tab`
- [ ] `dash-filter`
- [ ] `saved-status`
- [ ] `edit-profile`
- [ ] `profile-image`
- [ ] `verify-demo`
- [ ] `auth-go`
- [ ] `auth-password`
- [ ] `auth-resend`
- [ ] `auth-google-confirm`
- [ ] `auth-terms`
- [ ] `change-password`
- [ ] `security-demo`
- [ ] `google-link-toggle`
- [ ] `listing-prev`
- [ ] `clear-draft`
- [ ] `remove-listing-photo`
- [ ] `cover-listing-photo`

Form và trường nhập

- [ ] `group-form`
- [ ] `group-name`
- [ ] `group-type`
- [ ] `group-desc`
- [ ] `pw-`
- [ ] `change-password-form`
- [ ] `auth-`
- [ ] `auth-form`
- [ ] `demo-user`
- [ ] `group-search`
- [ ] `group-category`
- [ ] `condition`
- [ ] `min-price`
- [ ] `max-price`
- [ ] `search-input`
- [ ] `sort`
- [ ] `trade-query`
- [ ] `trade-kind`
- [ ] `trade-sort`
- [ ] `own-query`
- [ ] `own-kind`
- [ ] `own-category`
- [ ] `own-sort`
- [ ] `saved-query`
- [ ] `saved-kind`
- [ ] `saved-category`
- [ ] `saved-sort`
- [ ] `chat-search`
- [ ] `chat-form`
- [ ] `chat-upload`
- [ ] `contact-search`
- [ ] `quick-contact-search`
- [ ] `listing-photos`
- [ ] `listing-form`
- [ ] `listing-type`
- [ ] `edit-listing-form`
- [ ] `edit-name`
- [ ] `edit-type`
- [ ] `edit-cat`
- [ ] `edit-condition-input`
- [ ] `edit-price`
- [ ] `edit-want-input`
- [ ] `edit-desc`
- [ ] `offer-form`
- [ ] `global-query`
- [ ] `profile-form`
- [ ] `profile-cover-file`
- [ ] `profile-avatar-file`
- [ ] `profile-name`
- [ ] `profile-email`
- [ ] `profile-studentCode`
- [ ] `profile-faculty`
- [ ] `profile-major`
- [ ] `profile-cohort`
- [ ] `profile-bio`
- [ ] `share-url`
- [ ] `report-form`

### atmosphere.css

Tokens — --w, --speed, --auth-text, --auth-muted, --auth-line, --auth-field, --auth-accent, --auth-panel, --muted, --text, --mint, --ac-muted, --story-muted

Keyframes — sky-drift, sky-twinkle, celestial-set, celestial-rise, story-logo-ready

Responsive — (max-width:600px) | (prefers-reduced-motion:reduce) | (max-width:420px) | (max-width:760px)

### avatars.js

Hàm và luồng

- [ ] `defaultAvatar`
- [ ] `avatarSource`
- [ ] `personAvatar`

Hành động và trạng thái


Form và trường nhập


### index.html

Hàm và luồng


Hành động và trạng thái


Form và trường nhập

- [ ] `dialog`

### mobile.css

Tokens — --mobile-header-height, --mobile-bottom-height, --mobile-action-height, --mobile-vh, --auth-text, --auth-muted, --auth-line, --auth-field, --auth-accent

Keyframes — mobile-page-in

Responsive — (max-width:840px) | (max-width:460px) | (max-width:350px) | (max-width:840px) and (max-height:520px) | (hover:none) and (prefers-reduced-motion:no-preference) | (prefers-reduced-motion:reduce) | (max-width:400px) | (max-width:600px) | (min-width:841px) | (max-width:375px)

### polish.css

Tokens — --art-color

Keyframes — campus-shimmer, v50-toast, v50-heart, v50-pixels, v50-pin, v50-stamp

Responsive — (max-width:1050px) | (max-width:720px) | (prefers-reduced-motion:reduce) | (min-width:721px) and (max-width:1180px) | (max-width:390px) | (max-width:350px) | (min-width:721px) | (max-width:370px),(min-width:721px) and (max-width:900px) | (max-width:480px)

### polish.js

Hàm và luồng

- [ ] `pixelArt`
- [ ] `skeleton`
- [ ] `noticeKind`
- [ ] `relativeTime`
- [ ] `errorPage`

Hành động và trạng thái

- [ ] `home`

Form và trường nhập


### profile-images.js

Hàm và luồng

- [ ] `imagePosition`
- [ ] `positionCSS`
- [ ] `positionEditorMarkup`
- [ ] `bindPositionEditor`
- [ ] `paint`
- [ ] `update`

Hành động và trạng thái


Form và trường nhập


### scene.js

Hàm và luồng

- [ ] `campus`
- [ ] `plant`
- [ ] `book`
- [ ] `student`
- [ ] `colorFix`
- [ ] `draw`
- [ ] `tick`
- [ ] `hold`

Hành động và trạng thái


Form và trường nhập


### social.css

Tokens — --board, --hole

Keyframes — Không có

Responsive — (max-width:1100px) | (max-width:720px) | (prefers-reduced-motion:reduce)

### social.js

Hàm và luồng

- [ ] `createSocial`
- [ ] `commentPanel`
- [ ] `actionIcon`
- [ ] `postAction`
- [ ] `postActions`
- [ ] `composeChoice`
- [ ] `post`
- [ ] `feedList`
- [ ] `composer`
- [ ] `home`
- [ ] `mount`
- [ ] `loadMore`
- [ ] `details`
- [ ] `listingComments`
- [ ] `reviewList`
- [ ] `reviewAction`
- [ ] `profilePage`
- [ ] `blockedUsers`
- [ ] `myPosts`
- [ ] `savedPosts`
- [ ] `compose`
- [ ] `report`
- [ ] `share`
- [ ] `update`
- [ ] `handle`
- [ ] `notify`
- [ ] `syncNotifications`

Hành động và trạng thái

- [ ] `social-profile:`
- [ ] `detail:`
- [ ] `social-more`
- [ ] `group-info:`
- [ ] `social-compose`
- [ ] `social-listing`
- [ ] `social-create`
- [ ] `social-filter`
- [ ] `social-public-tab`
- [ ] `social-profile`
- [ ] `social-comments`
- [ ] `social-cancel-reply`
- [ ] `social-reply`
- [ ] `social-like`
- [ ] `social-save`
- [ ] `social-chat`
- [ ] `social-person-chat`
- [ ] `social-share`
- [ ] `social-menu`
- [ ] `social-listing-edit`
- [ ] `social-edit`
- [ ] `social-delete`
- [ ] `social-delete-confirm`
- [ ] `social-report`
- [ ] `social-comment-report`
- [ ] `social-comment-like`
- [ ] `social-comment-edit`
- [ ] `social-comment-delete`
- [ ] `social-comment-delete-confirm`
- [ ] `social-person-menu`
- [ ] `social-person-report`
- [ ] `social-review`
- [ ] `social-unblock`
- [ ] `social-person-block`
- [ ] `social-person-block-cancel`
- [ ] `social-person-block-confirm`

Form và trường nhập

- [ ] `social-search`
- [ ] `social-create`
- [ ] `social-photos`
- [ ] `social-report`
- [ ] `social-share-url`
- [ ] `social-edit-comment`
- [ ] `social-review`

### style.css

Tokens — --bg, --panel, --panel2, --text, --muted, --line, --primary, --blue, --mint, --shadow, --pixel, --cream, --font, --display, --ease, --mx, --my

Keyframes — float-soft, student-breathe, page-enter, modal-in

Responsive — (max-width:1000px) | (max-width:720px) | (prefers-reduced-motion:reduce) | (max-width:1050px) | (max-width:390px)

### terms.js

Hàm và luồng

- [ ] `termsPage`
- [ ] `mountTerms`
- [ ] `update`
- [ ] `goTo`

Hành động và trạng thái


Form và trường nhập

- [ ] `rule-search`

### ux.css

Tokens — --ring, --float-shadow, --board-paper, --board-text, --board-muted, --board-hole, --board-rim, --board-edge, --board-bg, --px, --py, --auth-text, --auth-muted, --auth-line, --auth-panel, --auth-field, --auth-accent, --rx, --ry, --pin-lean, --receipt-line, --receipt-ink, --receipt-muted

Keyframes — skeleton-pulse, badge-pop, confetti, pulse-typing, wave, sheet-in, auth-light, auth-float, pin-in, pin-out, quick-in, market-nav-in, feature-drift, campus-day-hold, campus-day-fade-in

Responsive — (max-width:1150px) | (max-width:900px) | (max-width:720px) | (max-width:390px) | (hover:none) | (prefers-reduced-motion:reduce) | (max-width:1050px) | (max-width:820px) | (hover:hover) and (prefers-reduced-motion:no-preference) | (max-width:360px) | (max-width:850px) | (max-width:600px) | (max-height:760px) and (min-width:601px) | (max-width:540px) | (max-width:1100px) | (max-width:680px) | (max-width:760px) | (min-width:761px) | (max-width:1000px) and (min-width:721px) | (max-width:840px) and (min-width:721px) | (max-width:800px) and (min-width:721px) | (max-width:350px) | (max-width:1000px) | (max-width:460px)

### workspace.css

Tokens — --workspace-top, --workspace-bottom

Keyframes — Không có

Responsive — (min-width:721px) | (min-width:721px) and (max-width:1050px) | (max-width:720px) | (max-width:380px)
