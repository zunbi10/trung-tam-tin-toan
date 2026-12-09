# Đưa trang lên Cloudflare (dữ liệu dùng chung, miễn phí)

Hướng dẫn này làm **hoàn toàn trên trình duyệt**, trong bảng điều khiển Cloudflare. Không cần cài phần mềm, không cần gõ lệnh.

Sau khi làm xong:
- Trang học chạy tại địa chỉ `https://<tên-dự-án>.pages.dev`.
- Tài khoản, lớp, tiến độ, bài nộp, điểm, điểm danh… lưu trên **Cloudflare D1** (một cơ sở dữ liệu nhỏ), mọi máy đều thấy chung.
- Bài học gốc vẫn nằm trong mã nguồn (thư mục `data/`), không chiếm chỗ trong cơ sở dữ liệu.

> **Quan trọng:** tài khoản Cloudflare của trung tâm đã có dự án Pages **`thiennhanedu`**. **Không mở, không sửa, không xoá dự án đó.**
> Hướng dẫn dưới đây tạo một dự án Pages **MỚI** và một cơ sở dữ liệu **MỚI**.

Thời gian: khoảng 20–30 phút.

---

## Bước 1. Tạo cơ sở dữ liệu D1

1. Đăng nhập <https://dash.cloudflare.com>.
2. Cột bên trái: **Storage & Databases** → **D1 SQL Database** → nút **Create** (Tạo).
3. Đặt tên: `trung-tam-db`. Vị trí (Location): để mặc định (hoặc chọn *Asia-Pacific*). Bấm **Create**.
4. Mở cơ sở dữ liệu vừa tạo → thẻ **Console**.
5. Mở file [`migrations/0001_init.sql`](../migrations/0001_init.sql) trên GitHub (kho `zunbi10/trung-tam-tin-toan`), bấm nút **Raw**, chọn hết (Ctrl+A), sao chép (Ctrl+C).
6. Dán vào ô lệnh trong Console → bấm **Execute**. Thấy báo thành công (không có chữ đỏ) là xong.
   Kiểm tra: gõ `SELECT name FROM sqlite_master WHERE type='table';` → Execute → phải thấy `docs`, `sessions`, `meta`.

Chạy lại file này lần nữa cũng không sao (không mất dữ liệu).

## Bước 2. Tạo dự án Pages MỚI nối với GitHub

1. Cột trái: **Workers & Pages** → nút **Create** → thẻ **Pages** → **Connect to Git** (Kết nối Git).
2. Chọn GitHub, cho phép Cloudflare đọc kho **`zunbi10/trung-tam-tin-toan`** (chỉ chọn kho này là đủ).
3. Chọn kho `trung-tam-tin-toan` → **Begin setup**.
4. Điền:
   - **Project name**: ví dụ `trung-tam-tin-toan` (đây sẽ là địa chỉ `trung-tam-tin-toan.pages.dev`). **Không dùng tên `thiennhanedu`.**
   - **Production branch**: `main`.
   - **Framework preset**: `None`.
   - **Build command**: để **trống**.
   - **Build output directory**: `/` (một dấu gạch chéo — trang tĩnh nằm ngay thư mục gốc).
5. Bấm **Save and Deploy**. Đợi 1–2 phút tới khi báo *Success*.

Cloudflare tự nhận thư mục `functions/` (máy chủ API ở `functions/api/[[path]].js`) và file `_headers`. Không phải cấu hình gì thêm cho phần này.

## Bước 3. Gắn cơ sở dữ liệu vào dự án (binding `DB`)

1. Mở dự án Pages vừa tạo → **Settings** → **Bindings** (ở một số tài khoản: *Functions → D1 database bindings*).
2. **Add** → chọn **D1 database**.
   - **Variable name**: gõ đúng `DB` (chữ in hoa, không dấu cách).
   - **D1 database**: chọn `trung-tam-db`.
3. Lưu. Làm cho cả môi trường **Production** (và *Preview* nếu muốn thử bản xem trước).
4. Vào thẻ **Deployments** → ở bản mới nhất bấm **⋯** → **Retry deployment** (triển khai lại để binding có hiệu lực).

### Biến môi trường (không bắt buộc)
**Settings → Variables and Secrets**:
- Không cần secret nào: phiên đăng nhập là chuỗi ngẫu nhiên lưu (dạng băm) trong D1, mật khẩu lưu dạng băm có muối.
- `BACKEND` = `local` (tuỳ chọn): **tạm tắt** chế độ dùng chung — trang quay về chế độ local (dữ liệu trong từng trình duyệt) mà không phải gỡ D1. Xoá biến này (hoặc đặt `cloud`) để bật lại. Đổi biến xong phải *Retry deployment*.

## Bước 4. Bật chế độ dùng chung — KHÔNG cần sửa mã

Mã nguồn để mặc định `BACKEND: "local"` trong `js/00-config.js`. Trang tự quyết định:
- Chạy trên Cloudflare Pages → file `_headers` gắn tiêu đề `X-TT-Backend`, trang hỏi `/api/config`; máy chủ có gắn D1 → trả `cloud` → trang dùng dữ liệu dùng chung.
- Chạy ở nơi khác (Vercel, GitHub Pages, mở file trực tiếp) → không có tiêu đề/máy chủ → tự về chế độ local như trước.

Kiểm tra nhanh: mở `https://<tên-dự-án>.pages.dev/api/config` → thấy `{"backend":"cloud",…}` là đúng.
Nếu thấy `{"backend":"local","reason":"Chưa gắn cơ sở dữ liệu D1…"}` → làm lại Bước 3 (nhớ *Retry deployment*).

(Tên miền riêng: gắn trong **Custom domains** của dự án Pages, không cần đổi gì khác.)

## Bước 5. Khởi tạo dữ liệu lần đầu

1. Mở `https://<tên-dự-án>.pages.dev`. Vì cơ sở dữ liệu còn trống, màn hình đăng nhập hiện thêm khung **“Khởi tạo dữ liệu lần đầu”**.
2. Nhập **mật khẩu cho tài khoản `admin`** (ít nhất 6 ký tự — ghi lại cẩn thận).
3. Ô “Kèm lớp và tài khoản mẫu”: để tích nếu muốn có sẵn lớp 6A/7A/8A/9A và các tài khoản mẫu (gv01/gv123, hs001/hs123, ph001/ph123, ht01/ht123…) để dùng thử. Dùng thật thì **bỏ tích** rồi tự tạo lớp, tài khoản trong trang Quản trị.
4. Bấm **Khởi tạo dữ liệu**. Xong thì đăng nhập bằng `admin` + mật khẩu vừa đặt.

Nút này chỉ chạy được **một lần**, khi cơ sở dữ liệu chưa có tài khoản nào. Sau đó khung tự ẩn.
Nếu đã khởi tạo kèm tài khoản mẫu: vào **Quản trị → Người dùng** đổi mật khẩu hoặc xoá các tài khoản mẫu trước khi dùng thật.

## Bước 6. Theo dõi hạn mức miễn phí

Gói miễn phí của D1: **5 GB** lưu trữ, **100.000 lượt ghi hàng/ngày**, **5 triệu lượt đọc hàng/ngày**. Pages Functions (Workers miễn phí): **100.000 request/ngày**.

- Xem số dùng: **Storage & Databases → D1 → trung-tam-db → Metrics** (Rows read / Rows written / Database size).
- Xem request API: **Workers & Pages → dự án → Metrics/Functions**.
- Cloudflare **không tự trừ tiền** ở gói miễn phí: vượt hạn mức trong ngày thì yêu cầu bị từ chối tới 0 giờ UTC (7 giờ sáng giờ Việt Nam) hôm sau.

Số đo thực tế (máy chủ chạy thử, xem `docs/KIEN-TRUC.md` mục v9): một buổi học (3 phần bài + 1 bài kiểm tra) tốn khoảng **2 lượt ghi tài liệu ≈ 8 hàng ghi D1** và 3 request; mỗi học sinh ≈ **0,1 MB/năm**.
Trang đã gộp lượt ghi (chờ 1,5 giây rồi gửi một lần), chỉ tải phần thay đổi và chỉ hỏi máy chủ mỗi 2 phút khi tab đang mở.

## Bước 7. Sao lưu

Có hai cách, nên làm cả hai:

1. **Time Travel của D1 (tự động):** D1 tự giữ lịch sử 7 ngày (gói miễn phí). Khi lỡ tay xoá: **D1 → trung-tam-db → Time Travel** → chọn thời điểm → *Restore*. (Khôi phục sẽ đưa CẢ cơ sở dữ liệu về thời điểm đó.)
2. **File lưu trữ (thủ công, nên làm cuối mỗi học kỳ):** đăng nhập `admin` → **Cài đặt** → mục **Lưu trữ năm học**:
   - Chọn ngày mốc = ngày mai (để lấy hết), bấm **Xuất & dọn dữ liệu năm học cũ** → trình duyệt tải về file `luu-tru-nam-hoc-….json`.
   - Chỉ muốn sao lưu, **không** xoá: bấm **Huỷ** ở khung xác nhận (file vẫn đã tải về).
   - Cất file vào Google Drive/USB.

### Cuối năm học: dọn dữ liệu cũ
1. **Cài đặt → Lưu trữ năm học**: điền tên năm học (vd. `2025–2026`) và ngày mốc (vd. `01/08/2026` — mọi bản ghi chi tiết trước ngày này).
2. **Xuất & dọn dữ liệu năm học cũ** → tải file JSON → kiểm tra file đã nằm trong thư mục Tải về.
3. Gõ `XOA` → **Xoá dữ liệu chi tiết**. Máy chủ xoá bài nộp, điểm chấm, điểm danh, buổi học, nhận xét, thông báo, học phí, hồ sơ tuyển sinh của năm cũ; giữ tài khoản + lịch sử lớp, lớp, sổ điểm, phiếu báo, tiến độ học và một bản **điểm tổng kết theo học sinh**.
4. Cần xem lại: **Nhập lại từ file** → chọn file → xem tóm tắt; bấm **Khôi phục vào kho** nếu muốn đưa dữ liệu chi tiết trở lại.

## Gỡ rối

| Hiện tượng | Cách xử lý |
|---|---|
| Trang vẫn ở chế độ local (mỗi máy dữ liệu riêng) | Mở `/api/config`. Báo `local` → chưa gắn binding `DB` hoặc đặt `BACKEND=local`; sửa rồi *Retry deployment*. Báo lỗi 404 → dự án chưa có thư mục `functions/` (kiểm tra nhánh `main`). |
| Lỗi “Máy chủ chưa gắn cơ sở dữ liệu D1” | Bước 3. |
| `no such table: docs` | Chưa chạy Bước 1 (migration) trên đúng cơ sở dữ liệu `trung-tam-db`. |
| Học sinh báo “Chưa có mạng — đã lưu tạm trên máy” | Bài làm nằm trong máy, có mạng lại sẽ tự gửi. Không xoá dữ liệu trình duyệt khi đang báo như vậy. |
| Quên mật khẩu admin | D1 → Console: không đọc được mật khẩu (đã băm). Cách nhanh: tạo lại cơ sở dữ liệu mới (mất dữ liệu) hoặc nhờ người kỹ thuật đặt lại. Hãy ghi mật khẩu admin cẩn thận. |

## Phương án dự phòng
Thư mục `supabase/` + `docs/SETUP-SUPABASE.md` giữ nguyên làm phương án dự phòng. Nếu dùng Supabase thì dùng dự án **`thiennhanedu-dev`**, không dùng dự án khác.
