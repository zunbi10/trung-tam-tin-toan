# Đưa trang lên mạng (miễn phí)

Trang là **web tĩnh** (chỉ gồm file HTML/CSS/JS), nên đưa lên hosting miễn phí rất dễ. Với chế độ dùng thật, cần làm [docs/SETUP-SUPABASE.md](SETUP-SUPABASE.md) trước.

## 0. Chuẩn bị bản để đưa lên (QUAN TRỌNG)

1. Sửa `js/00-config.js` (BACKEND, SUPABASE_URL, SUPABASE_ANON_KEY) theo SETUP-SUPABASE.md. Bản đưa lên không cần các thư mục `tests/`, `tools/`, `supabase/`, `docs/`, `.agents/` (bộ hướng dẫn cho công cụ soạn mã, v6).
2. **Xóa mật khẩu mẫu khỏi bản đưa lên.** `index.html` luôn tải `data/seed-users.js`, trong đó có mật khẩu tài khoản mẫu dạng chữ (admin123, gv123…) mà **ai cũng xem được** nếu file nằm trên web. Ở chế độ supabase file này không được dùng, nên trong **bản sao để đưa lên** hãy thay toàn bộ nội dung `data/seed-users.js` bằng đúng một dòng:

```js
window.SEED_USERS=[];window.SEED_CLASSES=[];
```

   Giữ nguyên file gốc trên máy bạn, vì script `tools/seed-supabase.mjs` còn cần nó.
3. Tạo thư mục đưa lên (ví dụ `trung-tam-public`) là **bản sao** của `trung-tam` rồi bỏ các mục ở bảng dưới.

### Cái gì đưa lên, cái gì không

| Mục | Đưa lên? | Ghi chú |
|---|---|---|
| `index.html`, `css/`, `js/` | **Có** | Bắt buộc. |
| `data/lessons-math.js`, `data/resources.js` | **Có** | Trang vẫn nạp chúng (nội dung công khai: bài học). |
| `data/seed-users.js` | Có, **nhưng đã thay bằng bản rỗng** (xem trên) | Bản gốc chứa mật khẩu mẫu. |
| `tests/` | **Không** | Chỉ để kiểm thử; chứa ảnh chụp, dữ liệu thử, ~10 MB không cần thiết. Đã kiểm tra: không chứa khóa bí mật, nhưng không có lý do để công khai. |
| `tools/` | **Không** | Script nạp dữ liệu. Không chứa khóa nào (khóa chỉ nhập lúc chạy), nhưng không cần trên web. |
| `supabase/` | **Không** | schema.sql và mã Edge Function chỉ dùng khi cài, không cần trên web. |
| `docs/` | Không | Tài liệu nội bộ. |
| Mọi file chứa `service_role` key | **Không bao giờ** | Dự án này không lưu khóa đó ở file nào; đừng tự thêm. |

Khóa **anon** trong `js/00-config.js` được phép công khai (đã nói ở SETUP-SUPABASE.md).

## 1. Thử nhanh trên máy

- **Cách 1:** nhấp đúp `index.html` để mở bằng trình duyệt. Chạy được ở chế độ `local`. Với `supabase` thường cũng chạy, nhưng nên dùng cách 2 cho chắc.
- **Cách 2 (khuyên dùng):** mở Terminal tại thư mục `trung-tam`, chạy:

```bash
python3 -m http.server 8000
```

  rồi mở http://localhost:8000. (Windows có thể dùng `python -m http.server 8000`.) Tắt bằng Ctrl+C.

## 2. Cloudflare Pages bằng kéo-thả (khuyên dùng)

1. Tạo tài khoản miễn phí tại **dash.cloudflare.com** (không cần thẻ).
2. Menu trái: **Workers & Pages** → **Create** → thẻ **Pages** → **Upload assets** (Direct Upload).
3. Đặt **Project name** (ví dụ `trung-tam-abc`) → **Create project**.
4. **Kéo thả thư mục** bản đưa lên (đã chuẩn bị ở mục 0) vào khung. Lưu ý kéo **thư mục chứa `index.html` ở gốc**, không phải thư mục cha của nó. Có thể nén thành .zip nếu giao diện yêu cầu.
5. Bấm **Deploy site**. Sau ít giây có địa chỉ `https://<tên-project>.pages.dev`. Mở thử và đăng nhập.
6. **Cập nhật phiên bản mới:** vào project → **Deployments** → **Create new deployment** (hoặc **Upload new version**) → kéo thả thư mục mới. Địa chỉ không đổi. Mỗi lần đưa lên là một bản mới; có thể quay về bản cũ trong danh sách Deployments.
7. Tên miền riêng (tùy chọn): project → **Custom domains**. Phải sở hữu tên miền (mất phí mua tên miền, còn Pages thì miễn phí).

## 3. Phương án khác: GitHub Pages

1. Tạo tài khoản github.com, tạo repository mới (**Public** mới dùng Pages miễn phí).
2. Tải **bản đưa lên** (đã làm mục 0) vào repository: **Add file → Upload files**, kéo thả nội dung (nhớ `index.html` ở gốc), **Commit changes**. **Đừng** tải `tests/`, `tools/`, `supabase/`, `.agents/`, `docs/`, và đừng để file seed-users.js gốc.
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch `main`, thư mục `/ (root)` → **Save**.
4. Sau 1–2 phút trang có tại `https://<tên-github>.github.io/<tên-repo>/`.
5. Cập nhật: tải file mới lên đè lên (Upload files), commit lại.

Lưu ý: repository public thì **mọi người xem được mã nguồn**. Vì vậy mới có yêu cầu không để mật khẩu mẫu và không bao giờ để service_role key trong đó.

## 4. Chế độ `local` chỉ để demo

Khi `BACKEND` là `"local"` (mặc định), dữ liệu (tài khoản, tiến độ, bài học chỉnh sửa) nằm **trong trình duyệt của từng máy** (localStorage):
- Máy/trình duyệt khác **không thấy** dữ liệu của nhau; xóa dữ liệu duyệt web là mất.
- Tài khoản mẫu và mật khẩu nằm trong mã nguồn, ai cũng đọc được.
- Giáo viên, phụ huynh **không** xem được tiến độ học sinh ở máy khác.

Vì vậy chỉ dùng `local` để giới thiệu/thử. **Dùng thật cho học sinh thì bắt buộc chuyển sang `supabase`.**

## 5. Kiểm tra sau khi đưa lên

1. Mở địa chỉ `.pages.dev` (hoặc github.io), tải lại bằng Ctrl+F5.
2. Đăng nhập bằng một tài khoản thật. Nếu báo lỗi, xem mục "Sự cố thường gặp" trong SETUP-SUPABASE.md.
3. Mở địa chỉ bằng điện thoại để chắc chắn dùng được.
4. Thử đăng nhập bằng mật khẩu mẫu cũ (`admin123`): phải **thất bại** sau khi bạn đã đổi mật khẩu.
