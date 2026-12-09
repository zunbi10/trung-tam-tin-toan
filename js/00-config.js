/* Cấu hình trang. Sửa tại đây khi triển khai. */
window.CFG = {
  CENTER_NAME: "Trung tâm Tin – Toán",   /* tên mặc định; admin đổi được trong Quản trị → Cài đặt (doc settings/center) */
  BACKEND: "local",                       /* "local" (localStorage + data/*.js) | "cloud" (Cloudflare D1, docs/DEPLOY-CLOUDFLARE.md) | "supabase" (docs/SETUP-SUPABASE.md).
                                             v9: để "local" vẫn TỰ chuyển sang cloud khi trang chạy trên Cloudflare Pages có /api/config (js/store/index.js) */
  API_BASE: "/api",                       /* v9: gốc API của máy chủ Cloudflare Pages Functions (chế độ cloud) */
  SUPABASE_URL: "",                       /* Supabase → Project Settings → API → Project URL, vd. https://abcd.supabase.co */
  SUPABASE_ANON_KEY: "",                  /* … → API → anon public key (được phép công khai) */
  AUTH_DOMAIN: "trungtam.local",          /* đuôi email giả: đăng nhập = <mã>@AUTH_DOMAIN; phải trùng secret AUTH_DOMAIN của Edge Function */
  AI: "off",                              /* "off": chỉ bật Thầy Sao khi chạy trong artifact có window.claude.use */
  SHOW_TIN_SGK: false                     /* v5: false = ẩn chương trình Tin học SGK với học sinh/giáo viên/phụ huynh (dữ liệu vẫn nạp, khóa Tin kỹ năng vẫn mở phần x-tin…);
                                             true = hiện lại thẻ "Tin học" và cây Tin SGK như bản v4 */
};
