# Áp dụng "Modern Web Guidance" (v6)

Bộ hướng dẫn **Modern Web Guidance** (nhóm Chrome, cùng Edge/Firefox/MDN; giấy phép Apache 2.0) được chép vào
`.agents/skills/modern-web-guidance/` (xem `NOTICE.md` ở đó: nguồn, giấy phép, cách dùng khi không có npm).

**Nguyên tắc của dự án:** ứng dụng phải chạy tốt trên Chrome/Edge/Firefox/Safari hiện hành và không hỏng trên máy cũ,
nên mọi thay đổi là **nâng cấp dần**: kiểm tra tính năng (`'popover' in …`, `@supports`, `CSS.supports`) và giữ nguyên
hành vi cũ khi trình duyệt thiếu tính năng. Không thêm thư viện/polyfill ngoài, không iframe, script ngoài chỉ từ
cdnjs/jsDelivr/unpkg, không phá CSP của artifact. Trạng thái Baseline lấy từ bản guide ngày 13/11/2026.

Mã chính: `js/95-modern.js` (nạp sau `js/90-events.js`, đối tượng `MWG`) và mục **10** cuối `css/app.css`.
Kiểm thử: phần "Modern Web" trong `tests/walk_v6.py` (popover bằng bàn phím, lỗi biểu mẫu có aria, 360px không tràn,
reduced-motion không chạy view transition, dự phòng khi không có Popover API, bảng 300+ học sinh, escape dữ liệu).

## Guide đã áp dụng

| Guide (`.agents/skills/modern-web-guidance/guides/…`) | Thay đổi | Dự phòng |
|---|---|---|
| `ui-components/dialog.md` (Rule 3: menu không phải dialog → popover) · Popover *Newly available 2025* | Sheet "Thêm" ở mobile là `<section popover id="navsheet">` luôn có trong DOM (js/80-ui.js `navSheet()`); bỏ `role="dialog"`/`aria-modal` tự chế; trình duyệt lo lớp trên cùng, Esc, bấm ra ngoài, trả focus về nút "Thêm". `js/95-modern.js` đồng bộ `S.navMore` qua sự kiện `toggle`, mở lại sau mỗi lần vẽ lại do dữ liệu cập nhật | Không có `HTMLElement.prototype.popover` → lớp phủ cũ (`.sheetback` + `role=dialog`, chỉ vẽ khi mở, Esc bằng JS) — không nạp polyfill ngoài |
| `ui-behaviors/declarative-dialog-popover-control.md` | Nút "Thêm" và nút đóng dùng `popovertarget` / `popovertargetaction="hide"` (không dùng `command`/`commandfor` — Invoker Commands mới Baseline 12/2025; không trộn hai cách trên cùng nút) | Như trên |
| `ui-behaviors/prevent-page-scroll-under-modal-dialog.md` | `.sheet[popover]{overscroll-behavior:contain}` + `::backdrop{overflow:hidden;overscroll-behavior:contain}`; không khóa cuộn bằng `overflow:hidden` trên `html/body` | Trình duyệt chưa áp dụng cho vùng không cuộn → vẫn chặn khi nội dung sheet tràn |
| `accessibility/accessible-error-announcement.md` | `MWG.sync()`: ô có `data-error` mang `aria-invalid="false"` từ đầu, chuyển `true` đúng lúc `:user-invalid` khớp (blur/change/input/invalid), chỉ thêm id lỗi vào `aria-describedby` khi đang lỗi; một vùng `aria-live="polite"` chung (`#mwg-live`) đọc lỗi sau 0,5 s; lưu thất bại → focus ô lỗi đầu tiên | Thiếu `:user-invalid` → theo dõi "đã nhập + đã rời ô" bằng `WeakMap`, gắn lớp `.uinv` |
| `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md` | Form tạo người dùng (js/85-roles.js): `required`, `pattern` (mã 2–30 ký tự, khớp kiểm tra của kho), `minlength=4` mật khẩu, dấu `*` có `aria-hidden` + câu giải thích, lời lỗi có chữ "Lỗi:" + icon; `MWG.checkFields()` chặn lưu, đánh dấu ô sai. CSS `:is(:user-invalid,.uinv)` (viền + nền đỏ, hiện `.ferr`) | `:is()` giữ quy tắc khi `:user-invalid` không được hỗ trợ; `.uinv` do JS đặt |
| `forms/autofill-sign-in-form.md` | Form đăng nhập (js/80-ui.js): bỏ `autocomplete="off"` ở `<form>`, `name` ổn định, `required`, `autocomplete="username"/"current-password"`, `autocorrect="off"`, `enterkeyhint`; nộp trống → `aria-invalid` + liên kết lỗi + focus ô trống (form `novalidate` để giữ thông báo tiếng Việt) | Thuộc tính lạ bị bỏ qua; thông báo lỗi chung `role="alert"` như cũ |
| `forms/form-fields-automatically-fit-contents.md` · field-sizing *Newly 2026* | Ô tự luận (`#esdraft`, bài kiểm tra tự luận), nhận xét, thông báo, nhận xét buổi học, câu hỏi thầy Sao: `field-sizing:content`, bề rộng cố định 100%, cao 3–16 dòng (`lh`) | Trong `@supports (field-sizing:content)`; trình duyệt cũ giữ `rows` cố định + kéo dọc (`resize:vertical`) — guide khuyên không làm mẹo lưới phức tạp |
| `visual-design/improve-text-layout-and-legibility.md` | Đã có từ v4 (`h1–h4{text-wrap:balance}`, `p{text-wrap:pretty}`); kiểm lại: không áp toàn cục `*` | Bị bỏ qua → xuống dòng thường |
| `css/size-aware-styling.md` · container queries *Widely 2023* | Thẻ giáo viên (`.tcard`) và báo cáo (`.report`) là container: số liệu 2 → 4 cột theo bề rộng thẻ, ô số liệu báo cáo 5 cột khi báo cáo ≥ 720px | Trong `@supports (container-type:inline-size)`; quy tắc `@media` cũ ở mục 7b là dự phòng |
| `ui-atoms/responsive-table.md` | `MWG.afterRender()`: mọi `.ptable/.gridwrap` thực sự tràn được thêm `tabindex="0"`, `role="region"`, `aria-label` = tiêu đề gần nhất + "(bảng cuộn được)", viền focus rõ. Đầu bảng dính đã có từ v4/v6 | Không phụ thuộc tính năng mới |
| `ui-behaviors/same-document-transitions.md` · View transitions *Newly 2025* | `vtRender()` bọc việc vẽ lại khi đổi trang con (tab quản lý, js/52-studio.js) và khi sang bước bài học (js/90-events.js); chỉ cross-fade 0,18 s; sau khi cập nhật DOM trả focus về nút vừa bấm hoặc `h1` (`tabindex=-1`) | Không có `document.startViewTransition` → vẽ lại ngay |
| `ui-behaviors/motion.md` | Không chạy view transition khi `prefers-reduced-motion: reduce` (kiểm tra bằng JS) + CSS `::view-transition-*{animation:none}` trong `@media (prefers-reduced-motion:reduce)`; không đặt `animation-duration:.01ms` toàn cục | — |
| `performance/defer-rendering-heavy-content.md` · content-visibility *Newly 2025* | `content-visibility:auto` + `contain-intrinsic-size:auto …` cho phần chắc chắn nằm dưới màn hình đầu: thẻ giáo viên từ thẻ 3, thẻ nhận xét từ thẻ 5, dòng điểm danh từ dòng 13, buổi học từ buổi 9, chương trong cây chương trình từ chương 5; khi in luôn `visible` | `@supports`; trình duyệt cũ vẽ đủ như trước |
| `performance/break-up-long-tasks.md` · Scheduler *Limited* | Trang "Học sinh" của hiệu trưởng với 300+ học sinh: vẽ ngay 120 dòng, phần còn lại nối 25 dòng/đợt, nhường luồng chính bằng `scheduler.yield()` khi quá 40 ms (`MWG.appendRows`, có mã chống nối nhầm bảng cũ). Đo: lượt vẽ trang từ ~95–110 ms còn ~40 ms (Chrome, 316 học sinh) | `setTimeout(0)` khi thiếu `scheduler.yield` (Safari) |
| `visual-design/customize-scrollbar-color-and-thickness.md`, `visual-design/dark-mode.md`, `visual-design/browser-ui-theming.md` | `scrollbar-color` theo token (`--muted` trên `--surface-3/-2`, tương phản ≥ 3:1, tự đổi sáng/tối), `scrollbar-width:auto` (không dùng `thin`); `scrollbar-gutter:stable` ở desktop; `<meta name="color-scheme" content="light dark">` + `theme-color` theo `prefers-color-scheme`. `color-scheme` trên `:root` đã có từ v4 | `@supports not (scrollbar-color:auto)` → `::-webkit-scrollbar` cũ; meta bị bỏ qua thì CSS vẫn đặt màu |
| `security/secure-external-subresources.md` | `<meta name="referrer" content="strict-origin-when-cross-origin">`; script KaTeX (cdnjs) và Skulpt (jsDelivr) nạp động với `referrerPolicy="no-referrer"`; `preconnect` tới `fonts.gstatic.com` (`crossorigin`) | **Chưa** thêm `integrity` (SRI): môi trường soạn không có mạng để tính băm từ bản gốc, đoán băm sai sẽ làm hỏng KaTeX — xem "Việc còn lại" |
| `security/sanitize-untrusted-html.md` (rà soát) | Ứng dụng không chèn HTML do người dùng soạn: mọi chuỗi từ kho đi qua `esc()`. Đã rà các trang v6 và sửa: `dmy()/dm()` (ngày lấy từ buổi học/kế hoạch) nay trả chuỗi đã escape; `value`/`data-id`/`data-d` của ngày ở điểm danh, Hôm nay; thông báo lỗi đăng nhập `S.err` (có thể chứa thông điệp máy chủ). Có test chèn `<img onerror>` vào buổi học | Không cần Sanitizer API (chưa có trên Safari) vì không có HTML người dùng |

### v7c (js/89-ops.js, css/app.css mục 13)

| Guide | Thay đổi |
|---|---|
| `ui-components/dialog.md` (Rule 1) | "Xếp lớp", xác nhận lên lớp/hoàn tác, xoá buổi học: `<dialog>` native mở bằng `showModal()`, có `aria-labelledby`, `autofocus` ở nút an toàn (Huỷ/Không), không `role="dialog"`/`aria-modal`/bẫy focus; `dialog:modal{overscroll-behavior:contain}` + `::backdrop{overflow:hidden;overscroll-behavior:contain}`. Dialog nằm ngoài `#app` nên không mất dữ liệu khi trang vẽ lại; Esc đóng và trình duyệt trả focus. (Không dùng `form method=dialog` vì 90-events chặn mọi submit.) |
| `forms/forms.md`, `forms/required-field-feedback.md`, `accessibility/accessible-error-announcement.md` | Form mới là `<form novalidate>` có tên (`aria-labelledby`), nhãn `for/id`, dấu `*` + `required`, `pattern`/`minlength`, `type="time|month|date|tel"`, `inputmode="numeric"` cho số tiền, `autocorrect="off"` ở ô mã; lỗi tại ô qua `MWG.checkFields` (aria-invalid + focus ô sai đầu tiên); `setCustomValidity` cho "giờ kết thúc sau giờ bắt đầu", "số tiền ≤ còn nợ"; bộ lọc bọc trong `<search>`; nhóm lựa chọn bằng `<fieldset>/<legend>` (fieldset `disabled` cho phần không dùng). |
| `ui-atoms/responsive-table.md` | Bảng mới có `<caption>`, `th scope=col/row`, vùng cuộn `.ptable` (MWG gắn `tabindex/role=region`); thời khoá biểu chuyển thành danh sách theo ngày ở < 768px thay vì bảng 8 cột. |
| `forms/form-fields-automatically-fit-contents.md` | Ô nhận xét phiếu báo `field-sizing:content` (3–10 dòng). |

## Đã cân nhắc nhưng không áp dụng

| Guide | Lý do |
|---|---|
| `ui-behaviors/light-dismiss-a-dialog.md` (`closedby="any"`) | Ứng dụng không còn modal `<dialog>` nào; popover `auto` đã có light dismiss sẵn. Các xác nhận xóa/khóa sổ là nút xác nhận tại chỗ, không chặn trang — giữ vậy. |
| `ui-behaviors/animate-to-from-top-layer.md`, `animate-element-entry-exit.md` | Sheet được vẽ lại khi dữ liệu cập nhật; hoạt ảnh vào sẽ chạy lại mỗi lần → giật. Ưu tiên ổn định. |
| `pwa/installable-web-app-metadata.md`, `pwa/offline-loading-and-updates.md` | Ứng dụng chạy cả từ `file://` và trong artifact (CSP chặn manifest/service worker dạng `data:`/blob). Manifest thật nên thêm khi đưa lên hosting tĩnh (docs/DEPLOY.md). |
| `accessibility/respect-os-text-scale.md` (`<meta name="text-scale">`) | CSS dùng cỡ chữ `px` (thang token v4); bật thu phóng theo hệ điều hành khi chưa chuyển sang `rem` có thể vỡ bố cục — cần chuyển token chữ sang `rem` trước. |
| `visual-design/dark-mode.md` phần `light-dark()` / `oklch` | Token màu đã có 3 khối (sáng · `prefers-color-scheme` · `data-theme`) cho nút đổi giao diện; viết lại bằng `light-dark()` không thêm lợi ích và rủi ro lệch màu. |
| `forms/branded-select-styling.md`, `custom-select-picker-layouts.md` (`appearance: base-select`) | Chưa Baseline; `<select>` gốc đủ dùng. |
| `ui-atoms/position-aware-tooltips.md`, anchor positioning | Không có tooltip tự chế cần định vị. |
| `performance/improve-next-page-load-performance.md` (speculation rules), `prerendering-*` | Ứng dụng một trang, không có điều hướng tài liệu. |
| `performance/optimize-script-priority.md` (`fetchpriority`) | Script nạp tuần tự ở cuối `<body>` (classic, phụ thuộc thứ tự); không có script bất đồng bộ quan trọng. |
| `performance/load-shared-resources-declaratively.md` | Guide đang ở trạng thái nháp/bị chặn (Cross-Origin Storage chưa phát hành). |
| `ui-components/tabs.md` (role=tablist, phím mũi tên) | Thanh trang con dùng `<button aria-pressed>` như điều hướng trang (mỗi tab đổi cả trang); chuyển sang mẫu tablist cần sửa nhiều bài kiểm thử cũ — để đợt sau. |
| `ui-components/persistent-toast-notifications.md` | Thông báo kết quả đã là `<p role="status">` tại chỗ. |
| `css/masonry-layout.md`, `visual-design/*` hiệu ứng | Không phù hợp phong cách v4 yên tĩnh. |

## Việc còn lại

- Thêm `integrity="sha384-…"` + `crossorigin="anonymous"` cho KaTeX 0.16.9 (cdnjs) và Skulpt 1.2.0 (jsDelivr) khi có mạng:
  `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`.
- Khi đưa lên hosting: thêm `manifest.webmanifest` + biểu tượng (guide `pwa/installable-web-app-metadata.md`).
- Chuyển token cỡ chữ sang `rem` rồi bật `<meta name="text-scale" content="scale">`.

## Cập nhật bộ hướng dẫn

Trên máy có npm (Node ≥ 22): `npx modern-web-guidance@latest install` (trình hướng dẫn cài cho agent đang dùng),
hoặc `npx modern-web-guidance@latest update` nếu đã cài bằng lệnh đó. Muốn giữ bản cục bộ cho agent không có mạng:
chép lại `skills/modern-web-guidance/{SKILL.md,guides}` + `LICENSE` của gói vào `.agents/skills/modern-web-guidance/`
và sửa dòng "Nguồn" trong `NOTICE.md`. Sau khi cập nhật, đọc lại trạng thái Baseline của các guide ở bảng trên
(ví dụ khi Popover/View transitions thành "Widely available" có thể bỏ nhánh dự phòng).
