# 01 — Product Vision | BAV Connect v1.0
**Slogan:** Connect More, Waste Less  
**Định vị:** Campus Marketplace & Community Platform; dự án nhóm tham gia Dev Champion, Khoa CNTT và Kinh tế số, Học viện Ngân hàng.

## Problem & value proposition
Sinh viên thường mua lại giáo trình, thanh lý đồ dùng, tìm người học cùng, đồng đội hoặc đồ thất lạc qua các nhóm rời rạc. Bài đăng dễ trôi, khó tìm đúng nhu cầu, khó đánh giá độ tin cậy. BAV Connect tập trung giao dịch C2C nội trường và kết nối nhu cầu, hỗ trợ tái sử dụng vật phẩm.
Giả thuyết này cần được kiểm chứng bằng khảo sát/phỏng vấn sinh viên, chưa phải kết quả khảo sát.

| Persona | Nhu cầu | Giá trị |
|---|---|---|
| Sinh viên tìm đồ | Giá hợp lý, tìm nhanh | Tìm kiếm/lọc, WANTED, matching |
| Sinh viên có đồ dư | Thanh lý, đổi, tặng | Listing, offer, giao dịch rõ ràng |
| Sinh viên tìm kết nối | Học, làm dự án, tìm đồ thất lạc | Community, yêu cầu, chat |
| Moderator/Admin | Môi trường đáng tin | Xác minh, báo cáo, kiểm duyệt, audit |

## Scope
- P0: account, email verification, student verification, RBAC; listing SALE/EXCHANGE/GIVEAWAY/WANTED; offer, giao dịch offline xác nhận hai bên, chat, thông báo, đánh giá, quản trị/kiểm duyệt.
- P1: Community (study/team/roommate/skill/event/lost/found/other), Smart Matching, Green Impact, analytics; hoàn thiện cho cuộc thi.
- P2 (ngoài baseline release): payments/escrow, vận chuyển, inventory, group chat, recommendation ML, semantic search/AI assistant, PWA, liên trường.
- Không thu hoa hồng, không giữ tiền, không cam kết chất lượng vật phẩm; hệ thống hỗ trợ kết nối.

## Core scenario
A đăng EXCHANGE giáo trình A, muốn giáo trình B; B đăng EXCHANGE giáo trình B, muốn A. Matching gợi ý → B gửi đề nghị → A chấp nhận → hai listing được giữ chỗ → chat thống nhất gặp → xác nhận hai bên → review → dashboard đếm hai vật phẩm tái sử dụng. Một kịch bản thứ hai: SALE/WANTED hoặc LOST/FOUND.

## KPI đề xuất (mục tiêu thử nghiệm, không phải số liệu thực)
| Chỉ số | Cách tính |
|---|---|
| Activation | Tài khoản verified tạo listing/post hoặc offer/request đầu tiên / tài khoản verified |
| Completion | Giao dịch COMPLETED / giao dịch kết thúc (COMPLETED + CANCELLED) |
| Reuse | COUNT transaction_items của giao dịch COMPLETED (chỉ vật phẩm vật lý) |
| Matching relevance | Top-5 suggestions được người dùng đánh dấu phù hợp / số suggestions feedback |
| Safety | Số report xử lý, thời gian xử lý; không công bố thông tin riêng |
Đo theo kỳ, phân biệt demo với production; mục tiêu cụ thể sau pilot. Không quy đổi CO₂/tiết kiệm tiền khi thiếu dữ liệu.
## Assumptions / open decisions
Nhóm 4 người, 30 ngày chỉ là kế hoạch giả định; deadline và rubric chính thức chưa có. Xác minh sinh viên thủ công bằng tài liệu tối thiểu, OA/email trường là option sau khi domain và quy trình được xác nhận. Cần nhóm thống nhất quy định nội dung và chính sách lưu/xóa dữ liệu trước public pilot; không tuyên bố có liên kết chính thức với nhà trường nếu chưa được phép.
