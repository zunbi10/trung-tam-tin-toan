# Modern Web Guidance — bản sao cục bộ (đọc trước khi dùng)

**Nguồn:** GoogleChrome/modern-web-guidance (gói CLI/skill, commit `4dd96834`, 10/11/2026) và
GoogleChrome/modern-web-guidance-src (mã nguồn guide, commit `3bb177a6`, 13/11/2026).
Trang chủ: https://developer.chrome.com/docs/modern-web-guidance

**Giấy phép:** Apache License 2.0 — xem `LICENSE` trong thư mục này. Các tệp `SKILL.md` và `guides/**`
được chép nguyên văn, không sửa. Tệp `NOTICE.md` này do dự án trung tâm thêm vào.

## Dùng thế nào (cho các agent sau)

- **Có npm/mạng:** làm đúng `SKILL.md`: `npx -y modern-web-guidance@latest search "<2–5 từ>"` rồi
  `npx -y modern-web-guidance@latest retrieve "<id>"`.
- **Không có npm (như môi trường soạn dự án này):** đọc thẳng `guides/<nhóm>/<tên>.md`
  (ví dụ `guides/ui-components/dialog.md`). Mỗi guide đã kèm trạng thái Baseline và cách dự phòng;
  với tính năng chưa "Widely available" BẮT BUỘC làm theo mục dự phòng.
- Chính sách trình duyệt của dự án: chạy tốt trên Chrome/Edge/Firefox/Safari hiện hành, không hỏng trên máy cũ
  → luôn nâng cấp dần (feature detect / `@supports`), **không** thêm thư viện/polyfill ngoài, script ngoài chỉ từ
  cdnjs/jsDelivr/unpkg, không phá CSP của artifact.
- Những guide đã áp dụng và lý do bỏ qua các guide khác: `docs/MODERN-WEB.md`.

## Cập nhật

Trên máy có npm: `npx modern-web-guidance@latest install` (hoặc `update` nếu đã cài bằng lệnh đó), rồi chép lại
`skills/modern-web-guidance/{SKILL.md,guides}` và `LICENSE` vào đây, sửa dòng "Nguồn" ở trên.
Thư mục `.agents/` không cần đưa lên hosting (chỉ dành cho công cụ soạn mã).
