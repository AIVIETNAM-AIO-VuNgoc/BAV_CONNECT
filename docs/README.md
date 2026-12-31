# BAV Connect — Docs bàn giao V59

Bộ này đi cùng `frontend/` trong gói bàn giao. Phạm vi: giữ giao diện demo hiện tại, hoàn thiện frontend trước, sau đó xây backend ExpressJS + Sequelize + PostgreSQL theo thiết kế CSDL 39 bảng. Backend chưa được đóng gói hoặc triển khai trong gói này.

## Thứ tự đọc

1. `HANDOFF_CODEX.md` — hiện trạng, lộ trình và yêu cầu triển khai.
2. `database/BAV_Connect_V59_Database_Design.md` — nghiệp vụ, quan hệ, quy tắc dữ liệu.
3. `database/BAV_Connect_V59_Tu_Dien_39_Bang.docx` — từng thuộc tính, kiểu, ràng buộc và PK/FK.
4. `database/BAV_Connect_V59_PostgreSQL.sql` — nguồn chuẩn cho schema PostgreSQL V59.
5. `database/BAV_Connect_V59_Smoke_Test.sql` — bài kiểm tra SQL tham khảo.

Khi tài liệu diễn giải khác script SQL, đối chiếu và chỉnh lại trước khi viết migration; không tự bỏ constraint hay trigger để khớp code nhanh.
