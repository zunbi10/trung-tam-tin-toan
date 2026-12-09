# Hướng dẫn cài đặt Supabase cho Trung tâm

Tài liệu này dành cho **người quản lý trung tâm, không cần biết lập trình**. Làm lần lượt từng bước, khoảng 45–60 phút cho lần đầu. Toàn bộ dùng gói **miễn phí**, **không cần thẻ ngân hàng**.

> Giao diện Supabase thỉnh thoảng đổi tên nút/menu. Nếu không thấy đúng tên ghi dưới đây, hãy tìm mục có ý nghĩa gần giống (ví dụ "API Keys" thay cho "API").

**Bạn cần chuẩn bị:** một địa chỉ email, một máy tính có trình duyệt, và (cho Bước 8) một máy cài **Node.js bản 18 trở lên** (tải ở nodejs.org, chọn bản LTS).

---

## Bước 1. Tạo tài khoản và project Supabase

1. Vào **https://supabase.com** → bấm **Start your project** (hoặc **Sign in**).
2. Đăng ký bằng email hoặc tài khoản GitHub. Xác nhận email nếu được hỏi.
3. Bấm **New project** (nếu được hỏi tạo "Organization" thì đặt tên bất kỳ, chọn gói **Free**).
4. Điền:
   - **Name**: ví dụ `trung-tam`.
   - **Database Password**: bấm **Generate a password**, rồi **chép lưu vào nơi an toàn** (sổ tay, trình quản lý mật khẩu). Ít khi dùng đến nhưng không xem lại được.
   - **Region**: chọn **Southeast Asia (Singapore)** để truy cập nhanh từ Việt Nam.
   - **Pricing plan**: **Free**.
5. Bấm **Create new project**, chờ 1–3 phút đến khi trang chủ project hiện ra.

## Bước 2. Tạo bảng dữ liệu (chạy file schema.sql)

1. Trong menu bên trái bấm biểu tượng **SQL Editor**.
2. Bấm **New query** (truy vấn mới).
3. Mở file `supabase/schema.sql` trong thư mục dự án bằng Notepad (hoặc trình soạn thảo bất kỳ), **chọn tất cả (Ctrl+A) → sao chép (Ctrl+C)**.
4. Dán vào khung soạn thảo trên Supabase (Ctrl+V), bấm nút **Run** (hoặc Ctrl+Enter).
5. Kết quả mong đợi: dòng **"Success. No rows returned"**. Có thể chạy lại nhiều lần không sao, không mất dữ liệu.
6. Kiểm tra: menu **Table Editor** phải thấy hai bảng `profiles` và `docs`.

## Bước 3. Bật đăng nhập bằng email, TẮT xác nhận email

Học sinh đăng nhập bằng "mã" (ví dụ `hs001`); hệ thống tự đổi thành email giả `hs001@trungtam.local`. Vì email giả không có thật nên **phải tắt bước xác nhận email**.

1. Menu trái: **Authentication**.
2. Vào **Sign In / Providers** (bản cũ: **Providers**) → bấm dòng **Email**.
3. Bảo đảm **Enable Email provider** đang **bật**.
4. **Tắt công tắc "Confirm email"**.
5. Bấm **Save**.

(Nếu quên bước này, người dùng sẽ không đăng nhập được dù đúng mật khẩu. Xem mục "Sự cố thường gặp".)

## Bước 4. Lấy địa chỉ và khóa, điền vào js/00-config.js

1. Menu trái: bấm biểu tượng bánh răng **Project Settings** → **API** (hoặc **API Keys**).
2. Chép **Project URL** (dạng `https://abcdxyz.supabase.co`).
3. Chép khóa **anon public** (chuỗi dài bắt đầu bằng `eyJ...`). Nếu trang chỉ hiện "Publishable key" (bắt đầu `sb_publishable_`) thì dùng khóa đó; còn khóa `anon` nằm ở thẻ **Legacy API Keys**. Khóa này **được phép công khai**, vì quyền truy cập thật do chính sách bảo mật (RLS) trong schema.sql kiểm soát.
4. Mở file `js/00-config.js` bằng Notepad và sửa **3 dòng**:

```js
BACKEND: "supabase",                          /* dòng 4: đổi "local" thành "supabase" */
SUPABASE_URL: "https://abcdxyz.supabase.co",  /* dòng 5: dán Project URL */
SUPABASE_ANON_KEY: "eyJhbGciOi....",           /* dòng 6: dán anon key */
```

5. Dòng 7 `AUTH_DOMAIN: "trungtam.local"`: **giữ nguyên** là được. Nếu đổi thì phải dùng đúng giá trị mới ở Bước 6 (secret `AUTH_DOMAIN`) và Bước 8 (`--domain=`). Đổi sau khi đã tạo tài khoản sẽ làm mọi người không đăng nhập được, nên đừng đổi.
6. Lưu file.

**Tuyệt đối không dán "service_role key" vào file này** (xem Bước 8).

## Bước 5. Triển khai Edge Function `admin-users` (để tạo/khóa/xóa tài khoản trên web)

Hàm này cho phép trang Quản trị tạo học sinh, đặt lại mật khẩu, khóa, xóa, nhập CSV. Không có nó, trang web vẫn học được nhưng **không quản lý được tài khoản** từ trang Quản trị.

### Cách A: qua Dashboard (dễ nhất, không cài gì)

1. Menu trái: **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. **Function name**: gõ đúng `admin-users` (chữ thường, có gạch ngang).
3. Xóa hết mã mẫu trong khung. Mở file `supabase/functions/admin-users/index.ts`, chép toàn bộ, dán vào.
4. Bấm **Deploy function**, chờ báo thành công.
5. Giữ nguyên tùy chọn **Verify JWT** ở trạng thái mặc định (bật). Trang web gửi kèm mã đăng nhập hợp lệ nên vẫn chạy bình thường.

### Cách B: qua Supabase CLI (cho người có chút kinh nghiệm)

Trên máy có Node 18+, mở Terminal/PowerShell tại thư mục `trung-tam`:

```bash
npx supabase login
npx supabase link --project-ref <mã-project>      # mã project là phần abcdxyz trong Project URL
npx supabase functions deploy admin-users
```

## Bước 6. Đặt secret cho Edge Function

- Ba biến `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` **Supabase tự cấp**, bạn không phải làm gì.
- Biến `AUTH_DOMAIN` hàm mặc định là `trungtam.local`, trùng với giá trị trong `js/00-config.js`, nên **nếu bạn giữ nguyên thì bỏ qua bước này**.
- Nếu đã đổi `AUTH_DOMAIN`: Dashboard → **Edge Functions** → **Secrets** (hoặc **Manage secrets**) → thêm `AUTH_DOMAIN` = giá trị mới. Hoặc bằng CLI: `npx supabase secrets set AUTH_DOMAIN=ten-mien-moi`.

## Bước 7. Đăng nhập admin lần đầu (sau khi nạp dữ liệu ở Bước 8)

Bước 8 mới tạo tài khoản admin, nên hãy làm Bước 8 trước rồi quay lại đây.

1. Mở trang web (xem docs/DEPLOY.md), vào màn hình đăng nhập.
2. Mã: `admin`, mật khẩu: `admin123`.
3. Vào **Quản trị → Người dùng**, tại dòng `admin` bấm **Đặt lại mật khẩu**, nhập mật khẩu mới (từ 6 ký tự, nên dài và khó đoán), bấm **Lưu**.
4. Đăng xuất rồi đăng nhập lại bằng mật khẩu mới để chắc chắn.
5. Các tài khoản mẫu khác (gv01, hs001…) có mật khẩu rất dễ đoán. **Hãy đặt lại mật khẩu hoặc xóa chúng** trước khi dùng thật.

## Bước 8. Nạp dữ liệu mẫu (96 bài học, tài nguyên, lớp, tài khoản mẫu)

Chạy **một lần** trên máy tính của bạn (không phải trên web).

1. Lấy **service_role key**: Supabase → **Project Settings → API** (hoặc **API Keys**) → mục `service_role` (thẻ **Legacy API Keys** nếu có) → bấm **Reveal** → chép.

   > **CẢNH BÁO:** service_role key là "chìa vạn năng", có thể đọc/xóa mọi dữ liệu và bỏ qua mọi quy tắc bảo mật. **Không** dán vào js/00-config.js, **không** đưa lên GitHub/Cloudflare, **không** gửi qua chat/email. Chỉ gõ vào cửa sổ lệnh trên máy bạn. Nếu lỡ lộ: Project Settings → API → đổi (rotate) khóa ngay.

2. Mở Terminal (Mac/Linux) hoặc PowerShell (Windows) tại thư mục `trung-tam`. Kiểm tra Node: `node -v` (phải hiện v18 trở lên).
3. Chạy thử (không gọi mạng, chỉ in số lượng):

```bash
SUPABASE_URL=https://abcdxyz.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx node tools/seed-supabase.mjs --dry-run
```

   Phải thấy: 16 người dùng, 2 lớp, 96 bài học, 9 tài nguyên.
4. Chạy thật (bỏ `--dry-run`):

```bash
SUPABASE_URL=https://abcdxyz.supabase.co SUPABASE_SERVICE_ROLE_KEY=eyJ... node tools/seed-supabase.mjs
```

   Trên PowerShell (Windows) dùng:

```powershell
$env:SUPABASE_URL="https://abcdxyz.supabase.co"; $env:SUPABASE_SERVICE_ROLE_KEY="eyJ..."; node tools/seed-supabase.mjs
```

5. Cuối kết quả có bảng "mã → mật khẩu". Supabase đòi mật khẩu từ 6 ký tự nên mật khẩu ngắn được thêm số `1` (ví dụ `gv123` thành `gv1231`; `admin123` giữ nguyên). **Chép bảng này** nếu cần. Chạy lại script không tạo trùng: tài khoản đã có sẽ bị bỏ qua.
6. Tùy chọn: `--only=lessons,resources` (chỉ nạp bài học và tài nguyên, không tạo tài khoản mẫu), `--password=MatKhauChung` (một mật khẩu cho mọi tài khoản mẫu), `--domain=...` (nếu đổi AUTH_DOMAIN).

> Nếu bạn không muốn tài khoản mẫu: chạy `--only=lessons,resources`, rồi tạo tài khoản admin đầu tiên bằng cách vào Dashboard → **Authentication → Users → Add user → Create new user** (email `admin@trungtam.local`, đặt mật khẩu, **bật Auto Confirm User**). Sau đó ở **Table Editor → profiles**, đổi cột `role` của dòng đó thành `admin` (hồ sơ tự tạo khi thêm user, nhưng mặc định là `student`).

## Bước 9. Thêm học sinh

**Từng người:** đăng nhập admin → **Quản trị → Người dùng → Tạo tài khoản** → điền mã (không dấu, ví dụ `hs011`), họ tên, vai trò, mật khẩu (từ 6 ký tự), lớp.

**Nhiều người bằng CSV:** **Quản trị → Người dùng → Nhập CSV**. Dán nội dung, mỗi dòng một người, các cột cách nhau bằng dấu phẩy (hoặc chấm phẩy, hoặc Tab):

```
code,name,role,password,class,birthYear
hs011,Nguyễn Văn B,student,matkhau11,L6A,2015
hs012,Trần Thị C,student,matkhau12,L6A|L8A,2014
gv03,Lê Văn D,teacher,giaovien3,L6A,
```

- `role`: student, teacher hoặc parent. Mật khẩu **phải từ 6 ký tự**.
- Nhiều lớp thì cách nhau bằng dấu `|`. Dòng tiêu đề (bắt đầu bằng `code`) được bỏ qua.
- Mỗi lần nhập tối đa 500 dòng. Dòng lỗi được liệt kê ngay bên dưới (ví dụ mã trùng); các dòng đúng vẫn được tạo.
- Mẹo: soạn trong Excel/Google Sheets rồi **Lưu thành CSV**, mở bằng Notepad, chép nội dung dán vào.

---

## Giới hạn gói miễn phí

| Hạng mục | Giới hạn Free (theo Supabase tại thời điểm viết) |
|---|---|
| Cơ sở dữ liệu | 500 MB (96 bài học chỉ ~0,7 MB; tiến độ học sinh nhẹ, đủ cho hàng nghìn học sinh) |
| Lưu trữ file | 1 GB (dự án hiện chưa dùng) |
| Người dùng hoạt động/tháng | 50.000 |
| Số project miễn phí | 2 |
| Kết nối realtime cùng lúc | khoảng 200 (vượt thì trang tự chuyển sang tải lại định kỳ 20 giây) |
| Thẻ ngân hàng | **Không cần** |

Các con số có thể thay đổi, hãy xem trang Pricing của Supabase để chắc chắn.

**Project tự tạm dừng sau 7 ngày không ai dùng.** Khi bị tạm dừng, trang web không đăng nhập được. Dữ liệu **không mất**.
- **Khôi phục:** vào supabase.com/dashboard → chọn project → bấm **Restore project** (một nút). Chờ vài phút. Project bị tạm dừng lâu (vài tháng) có thể không khôi phục được nữa, nên hãy tải bản sao dữ liệu định kỳ.
- **Cách tránh:** chỉ cần có người đăng nhập và học ít nhất một lần mỗi tuần là project không bị tạm dừng. Ngày nghỉ dài (Tết, hè): nhờ một người mở trang đăng nhập mỗi tuần, hoặc nâng lên gói Pro khi cần.
- **Sao lưu:** gói Free không có sao lưu tự động dùng được. Mỗi tháng nên vào **Table Editor → docs / profiles → Export → CSV** để giữ bản sao.

## Sự cố thường gặp

| Hiện tượng | Nguyên nhân và cách xử lý |
|---|---|
| Đăng nhập báo sai mật khẩu dù đúng | Chưa tắt "Confirm email" (Bước 3), hoặc `AUTH_DOMAIN` ở config khác lúc tạo tài khoản, hoặc mật khẩu seed đã bị thêm số `1` (xem bảng cuối Bước 8). |
| Thông báo "Chưa điền SUPABASE_URL / SUPABASE_ANON_KEY" | Chưa sửa `js/00-config.js` (Bước 4), hoặc chưa tải lại trang (Ctrl+F5). |
| "Không tải được supabase-js từ jsDelivr" | Máy không vào được internet/CDN. Kiểm tra mạng, thử lại. |
| "Edge Function admin-users chưa được triển khai" | Làm Bước 5; tên hàm phải đúng `admin-users`. |
| "Không gọi được Edge Function" | Mất mạng hoặc hàm chưa deploy. Xem tab **Logs** của hàm trong Dashboard. |
| "Tài khoản này không có quyền…" khi tạo tài khoản | Bạn không đăng nhập bằng admin, hoặc hồ sơ admin có `role` khác `admin` (kiểm tra Table Editor → profiles). |
| Đăng nhập được nhưng "Tài khoản chưa có hồ sơ" | Chưa chạy schema.sql (trigger tạo hồ sơ), hoặc tài khoản tạo thủ công. Chạy lại Bước 2; thêm dòng vào `profiles` hoặc tạo lại tài khoản. |
| Trang trống, không có bài học | Chưa chạy seed (Bước 8), hoặc tài khoản chưa đăng nhập. |
| Báo "Phiên đăng nhập đã hết hạn" | Đăng nhập lại. |
| Mật khẩu mới bị từ chối | Cần ít nhất 6 ký tự. |
| Mọi thứ đột nhiên không vào được sau kỳ nghỉ | Project bị tạm dừng; bấm **Restore project**. |
| Học sinh không thấy bài/lớp | Kiểm tra mã lớp của học sinh và lớp có khớp (ví dụ `L6A`), và tài khoản không bị khóa. |

## v5 — đổi id khóa kỹ năng (chạy một lần, khi nâng cấp từ bản v3/v4)

Bản v5 tách khóa cũ: `van-phong` → `word` / `excel`, `ai-tu-duy` → `tu-duy` / `ai-an-toan`, phần gõ phím của `may-tinh` level 2 → `go-phim` level 2
(bảng đầy đủ: `CURRICULUM.trackIdMap` trong `data/curriculum.js`). Chế độ local tự chuyển (LocalStore, cờ `trk`). Với Supabase, chạy trong **SQL Editor**
(sao lưu bảng `docs` trước):

```sql
-- bảng đổi "khóa:level" → khóa mới, level mới
create temp table trk_map(old_t text, old_l int, new_t text, new_l int);
insert into trk_map values ('may-tinh',2,'go-phim',2),('van-phong',1,'word',1),('van-phong',2,'excel',1),
  ('van-phong',3,'word',3),('ai-tu-duy',1,'tu-duy',1),('ai-tu-duy',2,'ai-an-toan',1);
-- bài nộp dự án + điểm: đổi id proj__<uid>__<khóa>__L<level>, trường track/level (grades: trường sub)
with m as (select d.collection, d.id, d.data, t.* from docs d join trk_map t
  on d.collection in ('submissions','grades') and d.id like 'proj\_\_%' and split_part(d.id,'__',3)=t.old_t and split_part(d.id,'__',4)='L'||t.old_l)
insert into docs(collection,id,data,owner,updated_at)
select collection, 'proj__'||split_part(id,'__',2)||'__'||new_t||'__L'||new_l,
  case when collection='submissions' then data||jsonb_build_object('track',new_t,'level',new_l,'movedFrom',id)
       else data||jsonb_build_object('sub','proj__'||split_part(id,'__',2)||'__'||new_t||'__L'||new_l) end,
  (select owner from docs x where x.collection=m.collection and x.id=m.id), now() from m
on conflict (collection,id) do nothing;
delete from docs d using trk_map t where d.collection in ('submissions','grades') and d.id like 'proj\_\_%'
  and split_part(d.id,'__',3)=t.old_t and split_part(d.id,'__',4)='L'||t.old_l;
-- lớp: tracks
update docs set data=jsonb_set(data,'{tracks}',(select coalesce(jsonb_agg(distinct x),'[]') from (
  select jsonb_array_elements_text(case e when 'van-phong' then '["word","excel"]'::jsonb when 'ai-tu-duy' then '["tu-duy","ai-an-toan"]'::jsonb else to_jsonb(array[e]) end) x
  from jsonb_array_elements_text(data->'tracks') e) s))
where collection='classes' and data ? 'tracks';
```
Mục "buổi khóa" trong `assignments` (type `session`) nên giao lại sau khi nâng cấp (số buổi của khóa mới khác khóa cũ).
Bài Tin kỹ năng mới (`data/lessons-kn.js`) được `tools/seed-supabase.mjs` nạp cùng bài Toán/Tin.

## Nâng cấp v6 (hiệu trưởng, sổ điểm, điểm danh, buổi học, nhận xét, thông báo, kế hoạch)

Chạy lại toàn bộ `supabase/schema.sql` trong SQL Editor (chạy nhiều lần không lỗi). Mục v6 ở cuối tệp: cho phép vai trò `principal`
trong `profiles`, các hàm `i_teach_class`, `i_teach_student_in`, `gb_locked`, `notice_for_me` và chính sách RLS cho
`gradebook`, `attendance`, `sessions`, `comments`, `notices`, `noticeReads`, `plan`. Tạo tài khoản hiệu trưởng ở trang Quản trị → Người dùng
(vai trò "Hiệu trưởng") hoặc bằng `tools/seed-supabase.mjs` (có `ht01`). Dữ liệu mẫu quản lý (điểm danh, cột điểm…) chỉ có ở chế độ local.

## Nâng cấp v7c (tuyển sinh, lên lớp, thời khoá biểu, sổ học phí, phiếu báo kết quả)

1. Chạy lại toàn bộ `supabase/schema.sql` (mục v7c ở cuối phần 5): thêm cột `profiles.history` (jsonb), `profiles.status`,
   `profiles.graduated_year`; chính sách RLS cho `admissions`, `opslog` (chỉ admin + hiệu trưởng), `fees` (admin + hiệu trưởng ghi;
   phụ huynh đọc khoản của con; học sinh chế độ người lớn đọc khoản của mình; giáo viên không đọc), `timetable` (thành viên lớp, giáo viên
   dạy buổi đó, phụ huynh), `reports` (giáo viên lớp ghi khi chưa duyệt; phụ huynh/học sinh đọc khi `status = 'approved'`).
2. Triển khai lại Edge Function: `supabase functions deploy admin-users` — v7c cho hiệu trưởng tạo tài khoản học sinh/phụ huynh và sửa
   `class_ids`/`child_ids` của họ (xếp lớp từ hồ sơ tuyển sinh); action `update` nhận thêm `history`, `status`, `graduated_year` (lên lớp, chỉ admin).
3. Dữ liệu mẫu v7c (thời khoá biểu, học phí, hồ sơ tuyển sinh) chỉ có ở chế độ local. **Chưa chạy được trên Supabase thật** trong môi trường soạn:
   hãy thử trên dự án thật với vài tài khoản (đặc biệt: phụ huynh chỉ thấy học phí/phiếu báo của con, giáo viên không thấy học phí).
   Lưu ý: số phiếu thu tự tăng đọc-rồi-ghi `opslog/receiptSeq` ở trình duyệt — hai người cùng ghi thu một lúc có thể trùng số; trung tâm nhiều
   thu ngân nên chuyển sang hàm SQL `nextval` (chưa làm).

## Nâng cấp v8 (giáo viên soạn bài, đề kiểm tra / ôn tập)

1. Chạy lại toàn bộ `supabase/schema.sql` (mục v8 cuối phần 5, idempotent): hàm `v8_*`, policy bài tự soạn (`lessons` có `data.owner`), `quizzes`,
   `quizKeys`, `docs_subs_write` mới (học sinh không ghi bài nộp kind `quiz`), trigger `docs_v8_guard` (bài gốc chỉ đọc trừ `enabled`; đề đã có bài nộp
   bị khoá câu hỏi/đáp án), RPC `quiz_submit` + `quiz_remove` (security definer — chấm phía máy chủ, học sinh không đọc được đáp án).
2. Không cần deploy lại Edge Function. Nạp dữ liệu mẫu v8 (bài + 2 đề của gv01 cho L6A): `node tools/seed-supabase.mjs --only lessons` (chạy sau khi đã có tài khoản gv01).
3. Đã chạy trên PostgreSQL 16 cục bộ với giả lập `auth` (`python3 tests/sql_v8.py`: schema chạy hai lần không lỗi + 35 kiểm tra RLS/RPC/trigger), **chưa chạy trên Supabase thật**.
   Hạn chế: học sinh đọc được nội dung câu hỏi (không đáp án) của đề đã phát hành trước giờ mở; giờ bắt đầu làm bài do trình duyệt gửi.

## Chưa kiểm chứng thực tế

Người viết tài liệu **chưa có mạng tới Supabase** nên chưa chạy hệ thống thật. Tình trạng kiểm thử:

**Đã kiểm tra (không cần Supabase thật):**
- `tests/supabase_mock.test.mjs`: 17/17 đạt (adapter với supabase-js giả).
- `tests/supabase_e2e_mock.py`: giao diện chạy trên trình duyệt với Supabase giả, qua.
- `schema.sql` chạy trên PostgreSQL 16 thường với môi trường Supabase giả (`tests/sql/`): chạy lại nhiều lần không lỗi, các kiểm tra phân quyền (RLS) theo vai trò đều đạt (v6: 61/61, gồm 18 kiểm tra mới cho hiệu trưởng, sổ điểm, điểm danh, thông báo).
- `seed-supabase.mjs --dry-run`: đọc đúng 16 người dùng, 2 lớp, 96 bài, 9 tài nguyên.

**Chỉ mới kiểm tra bằng mock hoặc đọc mã, CHƯA chạy thật:**
- Đăng nhập thật bằng Supabase Auth (email giả, tắt Confirm email).
- Edge Function `admin-users` trên môi trường Deno của Supabase (chưa deploy lần nào, chưa thử từng action).
- Script seed gọi API thật (tạo user qua Auth Admin API, upsert qua REST).
- Realtime (postgres_changes) thật; chỉ có đường dự phòng poll được test bằng mock.
- Trigger `on_auth_user_created` với bảng `auth.users` thật (test dùng bảng `auth.users` giả).
- Tên menu/nút trong Dashboard Supabase ghi ở trên viết theo giao diện đã biết, có thể đã đổi.
- Hiệu năng với nhiều học sinh cùng lúc.

Lần cài đặt đầu tiên nên thử với vài tài khoản, báo lại mọi lỗi gặp phải trước khi cho cả trung tâm dùng.
