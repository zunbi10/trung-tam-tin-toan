# Kiến trúc "Trung tâm" — giai đoạn 1

Mục tiêu: cùng một mã nguồn chạy được ở 3 nơi, **tất cả miễn phí**:
1. Mở trực tiếp `index.html` (file://) hoặc đăng làm artifact — chế độ **demo/local** (không cần backend).
2. Hosting tĩnh miễn phí (Cloudflare Pages / GitHub Pages / Netlify) + **Supabase** gói miễn phí — chế độ **supabase**.
3. (sau) PWA.

Thư mục: `/home/claude/trung-tam/`
```
index.html            shell: <link css>, các <script> theo thứ tự, KHÔNG fetch JSON (để chạy được từ file://)
css/app.css
js/00-config.js       window.CFG = {CENTER_NAME, BACKEND:"local"|"cloud"|"supabase", API_BASE, SUPABASE_URL, SUPABASE_ANON_KEY, AUTH_DOMAIN, AI:"off"}
js/store/local.js     LocalStore (localStorage + dữ liệu seed trong data/*.js)
js/store/supabase.js  SupabaseStore (supabase-js từ jsDelivr, chỉ nạp khi BACKEND==="supabase")
js/store/index.js     chọn adapter theo CFG → window.STORE
js/10-… 90-….js       mã trang cũ tách theo mốc section (giữ nguyên hành vi)
data/seed-users.js    window.SEED_USERS (chỉ dùng ở chế độ local)
data/lessons-math.js  window.SEED_LESSONS_MATH = [...]  (278 bài nhỏ, từ packs2-final.json; mỗi bài có parent/part/of/goal)
data/resources.js     window.SEED_RESOURCES
tools/seed-supabase.mjs   node script: đẩy data/*.js lên Supabase bằng service key (chạy trên máy quản trị)
supabase/schema.sql       bảng + RLS
docs/SETUP-SUPABASE.md, docs/DEPLOY.md, docs/KIEN-TRUC.md
```

## Giao diện STORE (cả hai adapter phải giống hệt)

```js
STORE.auth.signIn(code, password)  -> Promise<User|null>   // code = mã do trung tâm cấp, không dấu, không phân biệt hoa thường
STORE.auth.signOut()               -> Promise<void>
STORE.auth.current()               -> User|null             // phục hồi phiên (local: localStorage; supabase: session)
STORE.auth.onChange(cb)            // cb(User|null)
STORE.auth.setPassword(newPass)    -> Promise<void>         // tự đổi mật khẩu
// User = {id, code, name, role:"admin"|"principal"|"teacher"|"student"|"parent", classIds:[...], childIds:[...] (parent),
//         birthYear?, mode:"kid"|"adult", program?, mathBook?, mathGrade?}

// Dữ liệu: giao diện giống artifact db (Firestore-like) để engine cũ không phải đổi:
STORE.db.doc("progress/<userId>").get()/set(data)/update(data)
STORE.db.collection("lessons").get()  -> {docs:[{id, data()}]}
STORE.db.collection("lessons").onSnapshot(cb, errCb) -> unsubscribe   // local: gọi ngay 1 lần + mỗi khi set; supabase: realtime (postgres_changes), lỗi thì poll 20s
// Quy ước collection: progress, lessons, subjects, resources, classes, assignments, users (chỉ admin ghi), askLog
// Quyền (ở supabase bằng RLS, ở local bằng kiểm tra trong adapter):
//   student: đọc lessons/subjects/resources/classes của mình/assignments của lớp mình; ghi progress/<own id>
//   parent:  đọc progress của childIds, lessons…
//   teacher: đọc progress của học sinh trong classIds; ghi classes/assignments của mình; đọc users trong lớp
//   admin:   mọi thứ; tạo/sửa users (cấp mã + mật khẩu), lessons/subjects/resources

STORE.admin.createUser({code, name, role, password, classIds, childIds, birthYear, mode}) -> Promise<User>  // admin; v7c: principal tạo được role student/parent
STORE.admin.updateUser(userId, patch) -> Promise<User>  // admin; v7c: principal chỉ sửa classIds/childIds của học sinh/phụ huynh; patch nhận thêm history, status, graduatedYear
STORE.admin.resetPassword(userId, newPass) -> Promise<void>
STORE.admin.listUsers() -> Promise<User[]>   // teacher: chỉ trong lớp mình
STORE.admin.importCSV(text) -> Promise<{created, errors}>  // cột: code,name,role,password,class,birthYear
```

Supabase: bảng `profiles` (id = auth.users.id, code, name, role, class_ids text[], child_ids uuid[], birth_year, mode),
`docs` (collection text, id text, data jsonb, owner uuid, updated_at) khóa (collection,id); RLS theo bảng quyền ở trên.
Đăng nhập: email giả `code@<CFG.AUTH_DOMAIN>` + mật khẩu (tắt xác nhận email). Tạo user: admin gọi Edge Function `admin-users`
(service role; các action create/import/update/resetPassword/setLocked/delete; secret tuỳ chọn AUTH_DOMAIN) — đã làm ở giai đoạn 1-B;
`tools/seed-supabase.mjs` (chạy trên máy quản trị) chỉ dùng để nạp dữ liệu mẫu ban đầu. Hướng dẫn: docs/SETUP-SUPABASE.md.

## Vai trò & trang
- student: toàn bộ trang học hiện có (Tin + Toán).
- parent: trang phụ huynh hiện có, chọn con trong childIds.
- teacher: trang "Lớp của tôi": danh sách học sinh, số bài xong, sao, lần học cuối, câu sai nhiều; giao bài (assignment = {classId, lessonIds, due, note}); học sinh thấy "Bài được giao" trên trang chủ.
- principal (v6, hiệu trưởng/giám đốc): 7 trang Tổng quan · Lớp học · Giáo viên · Học sinh · Báo cáo · Thông báo · Kế hoạch năm học (+ Tiến độ) — xem mục v6.
- admin: trang "Quản trị" (+ mọi trang của hiệu trưởng từ v6): người dùng (tạo, nhập CSV, đặt lại mật khẩu, khóa), lớp (tạo, gán giáo viên/học sinh), Xưởng soạn bài (cũ), cấu hình tên trung tâm.

## Từ ngữ
"con/cháu/các con/gia đình/Nhà Mình" → "học sinh/trung tâm/{CFG.CENTER_NAME}". Xưng hô với học sinh vẫn "em"; người lớn vẫn "Mẹ" nếu mode adult → đổi thành "bác/anh/chị" trung tính: dùng "bạn".

## v3 — tái cấu trúc theo SGK Kết nối tri thức (chỉ KNTT)
Đặc tả: scratchpad/restructure/SPEC.md. Bỏ hẳn chọn bộ sách (MATH_BOOKS chỉ còn `kntt`; `books.ctst` bị bỏ qua, bài chỉ có CTST không hợp lệ).

Dữ liệu (`data/`):
- `curriculum.js` → `window.CURRICULUM` (khung Toán/Tin 6–8: học kỳ → chương → bài, hoạt động, đề kỳ, `tin.reuse`, `tracks`, `examFormat`, `chapterTest`, `mastery`). Chỉ đọc.
- `lessons-math.js` (SEED_LESSONS_MATH) + `lessons-tin.js` (SEED_LESSONS_TIN) — **sinh bằng `python3 tools/build-data.py`** từ scratchpad
  (math/packs4-kntt.json, math/nangcao/toan{6,7,8}-nangcao.json, tin/packs/*.json). Chạy lại sau mỗi lần nội dung đổi.
- LocalStore: nạp seed Toán + Tin; doc bài seed khác bản seed mới → thay (giữ `enabled`); doc `x-toan{6,7,8}-…`/`x-tin{6,7,8}-…` không còn trong seed
  mà có cờ `seed` hoặc còn `books.ctst` → xóa; bài Xưởng khác giữ nguyên.

Lesson JSON v1.2: bước `truefalse` {stem, items:[{s,a,why}×4], lv} (chấm thang Bộ GD 0/0,1/0,25/0,5/1,0); `lv` ∈ nb/th/vd/vdc ở câu quiz, numeric, essay,
truefalse; `optional` ("a"/"b", Tin 8) ở bài hoặc `books.kntt`; subj `tin` (môn "Tin học"); `track:{id,level,session}` đưa bài Xưởng vào khóa.

Mã nguồn mới:
- `js/62-program.js` — cây Lớp → Học kỳ → Chương/Chủ đề → Bài → Phần (`treeOf`), mức thành thạo (`progress.mastery[lessonId]={best,level,at,pAt,last,wrong}`),
  trang chủ học sinh (3 thẻ, bài được giao, tiếp tục học, mục tiêu tuần 3 phần, xếp hạng lớp tuần — reset thứ Hai), khóa kỹ năng, dự án, chứng nhận.
- `js/63-assess.js` — ngân hàng câu theo chương, Luyện tập chương (`progress.prac`), Kiểm tra chương (`progress.tests["toan-6-ch3"]`, 3 lần, 30 phút),
  đề giữa/cuối kỳ theo `examFormat` (hạt giống `userId|prog-grade-exam|lần`), trang in đề/đáp án (CSS `@media print`).
- `js/86-manage.js` — giáo viên (lưới học sinh × chương, chi tiết câu sai, chấm tự luận + dự án, giao bài mở rộng, in đề cho lớp, phạm vi đề, CSV UTF-8 BOM),
  phụ huynh ("Tuần này của con", in được), quản trị (lớp: `grade`, `programs`, `tracks`; tab "Đề kiểm tra").

Collection mới:
- `submissions/<id>` — bài nộp. Đề kỳ: id `exam__<uid>__<prog-grade-exam>__<lần>` {kind:"exam", uid, classIds, prog, grade, examId, attempt, seed,
  answers, auto, autoMax, essay:[{idx,qid,max,text}], essayMax, max}. Dự án: id `proj__<uid>__<khóa>__L<level>` {kind:"project", uid, track, level, desc, link}.
- `grades/<id cùng bài nộp>` — điểm giáo viên chấm: đề {essayScores, essayTotal, comment, by, byName} | dự án {rubric:[4×1..4], total, comment}. Đạt dự án ≥ 10/16.
- `settings/exams` — phạm vi đề sửa tay: `{toan:{6:{gk1:["1",…]}}, tin:{…}}`; không có thì lấy `CURRICULUM.*.exams[].lessons`.
Quyền (LocalStore = RLS `supabase/schema.sql`): học sinh ghi `submissions` của mình (data.uid = mình); giáo viên ghi `grades` cho học sinh lớp mình và
`settings/exams`; đọc submissions/grades: chính học sinh, phụ huynh của con, giáo viên của lớp, quản trị. Kiểm thử RLS: tests/sql/10-rls-check.sql (mục v3).

Kiểm thử v3: `tests/walk_v3.py` (luồng đầy đủ), `tests/smoke_all.py` (mọi bài Toán + Tin seed đi hết bước), regression walk_roles/walk9–12 đã cập nhật
những chỗ thay đổi có chủ đích (ghi chú `# v3 (chủ đích)` trong file test).

## v4 — giao diện (chỉ lớp trình bày, không đổi dữ liệu/chức năng)
- `css/app.css` viết lại có mục lục: tokens (thương hiệu xanh mực #1F4E9E + nhấn hoa mai #F2A516, semantic, chữ Be Vietnam Pro, spacing 4-pt, radius, shadow 3 mức),
  dark mode 3 khối, component, khung ứng dụng, widget học tập (giữ từ bản cũ, đã chuyển token), trang, in, giảm chuyển động. Token cũ (`--tim`, `--paper`, `--card`…) là bí danh.
- `index.html`: sprite icon SVG (`<symbol id="i-…">`, 45 icon) + script nhỏ áp theme đã lưu (`localStorage tt.theme`). Gọi icon bằng `icn(name)` (js/80-ui.js).
- Khung (js/80-ui.js `header()`): một `<header class="top">` = sidebar (≥1024px), sidebar icon (768–1023px), thanh trên + bottom-nav (<768px).
  Thanh chính là `.progsw` (học sinh) hoặc `.ptabs` (quản lý — đã chuyển từ trong trang vào khung); mục phụ/sheet "Thêm"/đổi giao diện dùng `data-act="nav"|"theme"`.
- `v4Polish()` đổi nút `.crumb` thành breadcrumb; `lesToc()` mục lục bước bên phải trình phát bài (≥1180px); `tableFilters()` ô tìm nhanh cho bảng ≥6 dòng; `texLong()` cho công thức dài cuộn ngang.
- Kiểm thử giao diện: `tests/walk_ui.py` (ảnh ở tests/out/ui/).

## v5 — chương trình theo tài liệu trường + Tin kỹ năng
Brief: scratchpad/restructure/UI5-BRIEF.md (nguồn: curriculum-school.json, curriculum-skills.json, school-map.json, K2-report.md, engine-needs.md).
- `data/curriculum.js` **sinh bằng `python3 tools/build-curriculum.py`** (version 5): `toan` = lớp 6 KNTT; lớp 7, 8 HKI theo thứ tự + tên của trường
  (lớp 8 "Chủ đề N", dòng phụ "SGK: Bài …"); lớp 9 HKI KNTT (+ Bài 27 dời về HKI), HKII theo trường + `practical` (Toán thực tế, ch 11, khóa `tt21…`);
  mỗi bài có `key, label, nos, sgk, dangs, kind, idMatch, movedFrom`; `place` = phần → chủ đề khi hai chủ đề trùng một bài SGK. `tracks` = 12 khóa × 3 level;
  `trackIdMap` = bảng đổi id khóa. `tin` (Tin SGK), `examFormat`… giữ nguyên.
- `tools/build-data.py` gộp thêm `math/school/*.json` (vào lessons-math.js) và `kn/packs/*.json` → `data/lessons-kn.js` (`SEED_LESSONS_KN`); gói JSON lỗi bỏ qua.
- Lesson JSON: `school {doc,unit}`, `dangs:[k]`, `dang` ở câu quiz/numeric/essay/truefalse, `kind`, `de {phut, thangDiem, diem, format}`, `track`, `answerFormula` (bỏ qua), grade 9.
- Cây (js/62-program.js): thẻ Bài liệt kê "Dạng k · tên" (gập/mở) + số câu luyện; "Luyện theo dạng" = 8 câu có `dang = k` (js/63-assess.js `dgStart`);
  phần `…-dang-k` hiện trong thẻ Bài dưới nhãn "Luyện theo dạng"; phần đề ôn tập (`…-c{ch}-de-on-tap-k` | kind `de-on-tap` | có `de`) → mục "Đề ôn tập chương"
  cuối chương, làm như đề kỳ (id đề `deot:<lessonId>`, submissions `exam__<uid>__toan-<lớp>-deot-<lessonId>__<lần>`, thang 10, tự luận giáo viên chấm, in được).
  Phạm vi đề: bài thuộc phạm vi khi `key` hoặc một số trong `nos` có trong danh sách (`unitInScope`).
- `CFG.SHOW_TIN_SGK` (js/00-config.js, mặc định false): ẩn thẻ/điều hướng/lưới/giao bài Tin SGK; "Khóa kỹ năng" đổi tên "Tin kỹ năng"; phần `x-tin…` vẫn mở từ khóa
  (giữ `S.prog="tracks"`, nút tiếp theo theo khóa). Đặt true → như v4. Phần `x-kn-…` chưa có trong kho → dòng "Đang soạn".
- LocalStore SEED_V=2: lớp mẫu L9A (gv09, hs091–hs093) + migration id khóa một lần (submissions/grades dự án, assignments buổi khóa, classes.tracks);
  Supabase: SQL ở docs/SETUP-SUPABASE.md mục v5.
- Excel lab (E1–E3): lưới A–H × 12, `$`, `&`, TRUE/FALSE, COUNT, COUNTA, ROUND, SUMIF, VLOOKUP (khớp chính xác), AND/OR/NOT, IF lồng, lỗi #DIV/0!/#N/A. ICON `life` (E8).
- Kiểm thử: `tests/walk_v5.py`, `tests/excel_lab.test.cjs`; hồi quy v3/v4 bật lại Tin SGK bằng `TIN_ON` (tests/v3lib.py, ghi chú `# v5 (chủ đích)`).

## v6 — quản lý cho giáo viên và hiệu trưởng (+ Modern Web)
Brief: scratchpad/restructure/MANAGE-BRIEF.md. Mã: `js/87-school.js` (dữ liệu chung, hiệu trưởng, khối hiển thị cho học sinh/phụ huynh),
`js/88-teach.js` (công cụ giáo viên), sửa nhỏ ở 62/65/80/85/86/90, store, schema. Modern Web Guidance: `js/95-modern.js` + docs/MODERN-WEB.md.
- **Vai trò `principal`** (mẫu `ht01`/`ht123`): đọc toàn trung tâm (chỉ đọc dữ liệu học tập); ghi `notices`, `plan`, `comments` loại `teacher`,
  `settings/exams` (phạm vi đề, gom về trang Kế hoạch). Điều hướng `PRINCIPAL_TABS` (js/87-school.js); admin thấy thêm các trang này.
- **Collection mới** (LocalStore + SupabaseStore `DOC_COLS` + RLS schema.sql mục v6):
  | collection | id | nội dung | ghi | đọc |
  |---|---|---|---|---|
  | `gradebook` | `<lớp>__<ct>` (meta: `cols[{id,name,kind,w,date}]`, `locked`) · `<lớp>__<ct>__<hs>` (`s:{colId:điểm}`) | sổ điểm, cột tự thêm có hệ số | GV của lớp khi sổ chưa khóa; admin | meta: thành viên lớp/PH; điểm: HS đó, PH, GV lớp, HT |
  | `attendance` | `<lớp>__<yyyy-mm-dd>__<hs>` | `s` p/e/u/l (có mặt/vắng P/vắng KP/muộn), `note`, `session` | GV lớp | HS đó, PH, GV lớp, HT |
  | `sessions` | `s<uid>` | buổi học `{classId,date,start,end,title,plan{ref,label},status:planned|taught,review}` | GV lớp | thành viên lớp, PH, HT |
  | `comments` | `st__<hs>__<W:tuần|M:tháng>__<gv>` · `tc__<gv>__…` | nhận xét học sinh (kind student) / nhận xét giáo viên của HT (kind teacher) | GV (HS lớp mình) / HT | HS, PH, GV lớp / GV được nhận xét |
  | `notices` | `n<uid>` | `{title,body,scope:{type:all|grade|class|users,…},roles[],by}` | HT, admin; GV: lớp mình hoặc HS lớp mình (nhắc bài) | người nhận (`noticeTo` = `noticeFor` = SQL `notice_for_me`) |
  | `noticeReads` | `<uid>` | `{ids:{noticeId:thời điểm}}` | chính người đó | chính người đó |
  | `plan` | `current` | `{year,terms[],exams[{grade,kind,prog,date}],holidays[]}` | HT, admin | mọi người đã đăng nhập |
- Số liệu tổng hợp tính **một lần mỗi lượt vẽ** (`SM()` khóa theo bộ đếm `RV` trong `render()`); trang Học sinh với 300+ dòng vẽ 120 dòng trước, phần còn lại nối dần.
- Giáo viên: "Lớp của tôi" có thanh mục con Tổng quan · Sổ điểm · Điểm danh · Lịch dạy · Nhận xét · Thông báo lớp; trang "Hôm nay". Giao bài thêm loại
  `deot` (đề ôn tập chương) và `dang` (luyện theo dạng), giao cho nhóm (`assignments.uids`), nhắc bài quá hạn (thông báo `scope.type="users"`).
  Cột sổ điểm tự động: kiểm tra chương, đề ôn tập, đề kỳ (hệ số mặc định 1/1/2/3); TB môn = Σ(hệ số × điểm)/Σ hệ số trên cột có điểm.
- Học sinh/phụ huynh: chuông thông báo trên khung + khối "Thông báo mới", "Sắp tới" (kế hoạch + buổi học tới), chuyên cần; phụ huynh thấy điểm danh tuần và nhận xét.
- Seed demo (LocalStore `SEED_V=3`, cờ `META.v6`, chỉ một lần, chỉ thêm doc còn thiếu): điểm danh 2 tuần (băm mã HS + ngày, không ngẫu nhiên), 2 cột điểm Toán,
  buổi học sắp tới, 2 thông báo, kế hoạch năm học tính theo ngày nạp. Supabase: chạy lại `supabase/schema.sql` (idempotent) — xem docs/SETUP-SUPABASE.md mục v6.
- Kiểm thử: `tests/walk_v6.py` (quản lý + Modern Web), `tests/sql/10-rls-check.sql` (18 kiểm tra v6); thay đổi có chủ đích ở test cũ ghi `# v6 (chủ đích)`.

## v7 — hình vẽ khai báo, sổ tay hình học, kiểm tra đầu vào, lưu bài dở, kiểm thử nhanh
Brief: scratchpad/v7/CODE1-BRIEF.md · hợp đồng dữ liệu: scratchpad/v7/FORMATS.md (mục cuối "Bổ sung của kỹ sư" = khoá tuỳ chọn thêm).
- **Hình `fig`** — `js/61-fig.js` (không phụ thuộc trang; chạy cả trong node qua `module.exports`): `figSVG(fig,{standalone})` → `<svg class="fig" role="img" aria-label=alt>`,
  toạ độ toán học (y lên), co giãn đều hai trục, cắt khoảng trống, nới khung cho nhãn sát mép; điểm, đoạn (dash/bold/arrow), đường thẳng/tia kéo tới mép, đường tròn/cung,
  đa giác tô, góc (cung 1–3 vạch, góc vuông, nhãn), gạch bằng nhau, mũi tên song song (nhóm theo số mũi tên), chữ (`at` | `mid`+`side`), hệ trục + lưới, đồ thị hàm
  (bộ phân tích biểu thức an toàn, không eval), biểu đồ cột/quạt/đoạn thẳng. Nhãn tự đặt: thử 48 vị trí quanh điểm, chọn vị trí ít đè nét/chữ nhất (chữ có viền nền).
  Màu: lớp `.fg-*` trong css/app.css mục 11 (token → tự đổi dark mode, bản in đậm). `figCheck` (cấu trúc), `figGeomCheck` (khớp ràng buộc), `figBox` (khung hình).
  Gắn vào: bước say (`v`), `example.fig`, câu quiz, numeric, essay, truefalse (bước học + ngân hàng câu: luyện tập/kiểm tra chương/đề kỳ/đề ôn tập + trang in đề/đáp án),
  mục sổ tay, câu đề đầu vào. Hình lỗi: bỏ qua + `console.warn` (một lần), bài vẫn nạp (`validateLessonJSON(o,{figSoft:true})` khi nạp kho); Xưởng/validate-pack báo lỗi.
- **Công cụ người soạn**: `node tools/fig-preview.mjs <file.json> <thư-mục-ra>` (mỗi fig một .svg độc lập + preview.html sáng/tối/360px kèm lỗi),
  `python3 tools/fig-check.py <file.json…>` (góc vuông ±1°, nhãn "60°" ±1°, cùng số gạch ±2%, song song ±1°; cảnh báo tỉ lệ độ dài ±3%), `scratchpad/math/validate-pack.js` kiểm cả fig
  (nạp `js/61-fig.js`, đổi đường dẫn bằng biến môi trường `FIG_JS`).
- **Sổ tay hình học** — `js/64-handbook.js`, `data/handbook.js` (`window.HANDBOOK`, sinh từ `scratchpad/v7/handbook/geo<lớp>.json`): trang `handbook` (tìm không dấu tại chỗ,
  lọc lớp, mục lục chủ đề, "Cách dùng khi chứng minh", in A4). Lối vào: khối ở đầu cây Toán + nút "Sổ tay" trên trình phát bài hình học (`hbIsGeo`: tên chương/bài/mạch), có nút về đúng bước.
- **Kiểm tra đầu vào** — `js/66-placement.js`, `data/placement.js` (`window.PLACEMENT`, khoá = tên file trong `scratchpad/v7/placement/`). Khoá kỹ năng: khối trên trang khoá →
  làm (xáo câu trong từng cấp, đồng hồ, hết giờ tự nộp) → đề xuất cấp theo luật FORMATS §3 (`plLevelFor`). Toán: "Kiểm tra kiến thức nền lớp N" đầu cây lớp N → chủ đề yếu
  (đúng < 2/3 câu của chủ đề) + nút tới chương ôn (`reviewGrade`/`reviewCh`). Lưu `progress.placement[<khoá>|toan<N>]`; hồ sơ học sinh (`vStuProfile`, dùng chung GV/HT/QT) có mục "Kiểm tra đầu vào".
- **Lưu bài dở** — `js/67-draft.js`: kiểm tra chương, đề ôn tập chương, đề giữa/cuối kỳ, luyện tập chương/luyện theo dạng → `progress.draft` (một ô:
  `{kind:"ct"|"ex"|"cp", key, title, savedAt, t0, min, state}`; ghi sau 0,6 s mỗi thay đổi và ngay khi ẩn tab/rời trang). Đề kỳ dựng lại từ hạt giống; kiểm tra chương lưu danh sách câu.
  Tải lại → trang chủ + cây chương trình hỏi "Làm tiếp" (bài có giờ: thêm "Nộp bài"; luyện tập: "Bỏ"). Đồng hồ tính từ `t0` thật; đã hết giờ → tự nộp với các câu đã làm + báo "đã tự nộp".
  Móc: bọc `ctSubmit`/`exSubmit`/`cpFinish` (xoá nháp) và `afterRender` (sau DOMContentLoaded). Không đổi schema Supabase (nằm trong doc `progress`).
- `tools/build-data.py` thêm `build_v7()`: gộp handbook + placement, file thiếu/hỏng JSON/sai cấu trúc → in "CẢNH BÁO … bỏ qua", không làm hỏng bản dựng.
- Thứ tự nạp (index.html): data/handbook.js, data/placement.js sau resources.js; js/61-fig.js sau 60-math; 64-handbook sau 63-assess; 66-placement, 67-draft sau 65-progress.
- Kiểm thử: `tests/walk_v7.py` (82 kiểm tra), `tests/fig_tools_test.py`; `tests/smoke_all.py` viết lại (đi bài trong một `page.evaluate` theo lô, 4 trang song song, phủ thêm 156 phần
  `x-kn-`: ≈20 phút → < 1 phút); `tests/walk12.py` phần "CDN lỗi" chờ theo điều kiện thay vì chờ cố định; `bash tests/run_all.sh [bộ…]` chạy mọi bộ + bảng tổng hợp
  (`tests/out/run_all/summary.txt`). Thay đổi có chủ đích trong test cũ ghi `# v7 (chủ đích)`.

## v7c — vận hành trung tâm: tuyển sinh, lên lớp, thời khoá biểu, học phí, phiếu báo kết quả
Brief: scratchpad/v7/OPS-BRIEF.md. Mã: **`js/89-ops.js`** (nạp sau 88-teach, trước 90-events; bọc `roleTabs`, `vParent`, `v6Subscribe`, `stuSideHTML`,
`vTeacherToday`, `vAdultHome` — không sửa logic file cũ) + CSS mục **13** cuối `css/app.css`. Mọi thứ miễn phí, chạy LocalStore; Supabase: schema.sql mục v7c
+ Edge Function `admin-users` (chưa chạy thử trên Supabase thật — docs/SETUP-SUPABASE.md mục v7c).
- **Collection mới** (LocalStore `COLS` + SupabaseStore `DOC_COLS` + RLS):
  | collection | id | nội dung | ghi | đọc |
  |---|---|---|---|---|
  | `admissions` | `adm<uid>` | `{name, grade (6–9, 0 = người lớn), program, parentName, parentPhone, trialCode?, status new→consulted→placed / cancelled, note, uid?, classId?, parentUid?}` | admin, HT | admin, HT |
  | `timetable` | `tt<uid>` | `{classId, dow 1=Thứ Hai…7=CN, start, end "HH:MM", subject, teacherId, teacherName, room, note}` | admin, HT | thành viên lớp, GV dạy buổi đó, PH |
  | `fees` | `<kỳ>__<hs>__<slug khoản>` | `{uid, classId, period "YYYY-MM", item, amount, discount, paid, payments[{no, amount, date, by, byName, note}], note}` (VND, số nguyên) | admin, HT | admin, HT; PH (con); HS chế độ người lớn (của mình). GV: không |
  | `reports` | `<lớp>__<kỳ>__<hs>` | `{uid, classId, term (id học kỳ trong plan), year, comment, status draft→submitted→approved, by, byName, approvedBy, approvedByName, approvedAt}` | GV lớp (khi chưa duyệt, không tự duyệt); admin, HT | GV lớp; admin, HT; PH/HS khi đã duyệt |
  | `opslog` | `receiptSeq` (`{n}` số phiếu thu cuối) · `promotion` (lần lên lớp gần nhất + `snapshot` để hoàn tác) | | admin, HT | admin, HT |
- `users` (profiles) thêm `history[] {year, classId, className, grade}`, `status: "graduated"`, `graduatedYear`. `classes` thêm `year`.
- **Tuyển sinh** (admin, HT): bảng hồ sơ + lọc trạng thái; form thêm/sửa (nhãn, `required`, `aria-invalid`, lỗi tại ô). **Xếp lớp** = hộp thoại `<dialog>` native
  (ngoài `#app` nên không bị vẽ lại): gợi ý lớp cùng khối, sĩ số ít trước; mã `hsNNN`/`phNNN` tự tăng, mật khẩu 6 ký tự ngẫu nhiên (hiện trong thông báo để trao gia đình);
  tuỳ chọn tạo tài khoản phụ huynh riêng hoặc gắn phụ huynh có sẵn; nếu hồ sơ có "mã tài khoản học thử" → hiện kết quả `progress.placement` (`plProfileHTML`) và
  cho dùng luôn tài khoản đó. Hiệu trưởng được tạo tài khoản học sinh/phụ huynh (LocalStore `admin.createUser/updateUser` + Edge Function kiểm tra cùng luật).
- **Lên lớp cuối năm** (chỉ admin — đổi tài khoản và lớp): năm học mới (mặc định năm hiện tại + 1) → bảng xem trước mỗi lớp → đích (mặc định `L6A→L7A…`, khối 9 → "đã ra trường",
  có thể chọn lớp khác / giữ nguyên / lớp mới tạo khi chạy) → hộp thoại xác nhận. Học sinh chuyển cùng lớp nguồn (giáo viên ở lại lớp/khối của mình); ghi `history`,
  `mathGrade`, `classes.year`; lớp 9: `status:"graduated"`, bỏ khỏi lớp, KHÔNG xoá tài khoản; tiến độ/điểm/điểm danh cũ giữ nguyên (khoá theo lớp cũ).
  Trước khi chạy lưu `opslog/promotion.snapshot` (lớp + trường của từng học sinh) → nút **Hoàn tác** khôi phục, xoá lớp tạo mới.
- **Thời khoá biểu**: `ttConflicts`/`ttConflictsFor` — hai buổi cùng thứ, giờ chồng nhau (`a.start < b.end && b.start < a.end`) và cùng giáo viên / cùng phòng
  (không phân biệt hoa thường, khoảng trắng) / cùng lớp. Form báo ngay trong vùng `aria-live` khi nhập; lưu lần đầu bị giữ lại, phải bấm "Vẫn lưu dù trùng lịch";
  trang con "Xung đột". Lưới tuần (bảng giờ × thứ, caption, `th scope`) trên desktop/bản in, danh sách theo ngày ở < 768px. Giáo viên/học sinh/phụ huynh xem lịch của mình
  (tab "Thời khoá biểu"/"Lịch học", học sinh: trang `ttable`), in được; khối **"Buổi học sắp tới"** (7 ngày tới) trên trang chủ học sinh, "Hôm nay" của GV, "Tuần này" của PH.
- **Sổ học phí** (chỉ ghi sổ; không cổng thanh toán): lập khoản theo lớp (bỏ qua khoản trùng), ghi nhận thu (≤ còn nợ) → phiếu thu A5 (`@page a5`, `body:has(#rcpt){page:a5}`),
  số tự tăng 6 chữ số (`opslog/receiptSeq`, lấy max với số đã cấp), số tiền bằng chữ `vndWords` ("linh", "mốt", "tư", "lăm"; tối đa < 10^12), tiền `vnd()` = `1.200.000 ₫`
  (không phụ thuộc ICU); công nợ theo lớp + CSV UTF-8 BOM (`csvDownload`). Phụ huynh/học viên người lớn chỉ xem (và xem phiếu thu của mình).
- **Phiếu báo kết quả** (A4): `rcData` = chuyên cần trong khoảng ngày học kỳ (`plan.terms`), thành thạo theo chương Toán của học kỳ (`mAvg` trên `chParts`),
  điểm = cột sổ điểm (`gbCols`: kiểm tra chương từ `progress.tests`, đề kỳ đã chấm, cột tự nhập) + TB môn, khoá kỹ năng (`trackProgress`) + chứng nhận (`projStatus`),
  nhận xét GV, ba ô ký. GV nhập nhận xét → Lưu nháp/Gửi duyệt; HT/admin duyệt từng phiếu hoặc hàng loạt, "In cả lớp" (mỗi phiếu một trang `break-after:page`);
  phiếu chưa duyệt in kèm dòng "Bản nháp". PH xem phiếu của con sau khi duyệt.
- Điều hướng: admin + Tuyển sinh, Lên lớp, Thời khoá biểu, Học phí, Phiếu báo kết quả (18 tab); HT + 4 (không Lên lớp); GV + Thời khoá biểu, Phiếu báo; PH + Lịch học,
  Học phí, Phiếu báo. Học sinh: không thêm mục điều hướng (lối vào từ "Buổi học sắp tới"); học viên người lớn: thẻ "Học phí của bạn" trên trang chính.
- Seed demo (cờ `META.v7c`, một lần, cả kho cũ — đây cũng là migration; chỉ thêm doc còn thiếu, `SEED_V` giữ 3): 8 buổi TKB cho L6A/L7A/L8A/L9A (không trùng),
  6 khoản học phí tháng hiện tại (3 phiếu thu đã cấp), 3 hồ sơ tuyển sinh tên hư cấu, số điện thoại dạng 0900 000 1xx.
- Sửa lỗi cũ: `classIdsOf` (LocalStore) lấy mã lớp từ khoá doc — doc lớp ghi qua `set()` không có trường `id` làm `classIds` chứa `null`.
- Kiểm thử: `tests/walk_v7c.py` (102 kiểm tra; ảnh ở `tests/out/v7c/`), thêm vào `tests/run_all.sh`. Thay đổi có chủ đích ở test cũ ghi `# v7c (chủ đích)`
  (số tab của admin/HT trong walk_roles, walk_v6).
- Hạn chế: số phiếu thu tăng phía trình duyệt (Supabase nhiều người thu cùng lúc có thể trùng số); thời khoá biểu là lịch tuần cố định (không có ngày nghỉ lễ/học bù —
  buổi học cụ thể vẫn ở `sessions` của giáo viên); lên lớp chỉ giữ một ảnh chụp gần nhất để hoàn tác.

## v8 — giáo viên, hiệu trưởng, admin tự soạn bài học, bài kiểm tra, bài ôn tập (không cần JSON)
Mã mới: **`js/53-author.js`** (bài tự soạn — trình soạn biểu mẫu, kho bài gốc, khối hiển thị cho học sinh), **`js/68-quiz.js`** (đề kiểm tra / ôn tập —
trình soạn đề, trang làm bài, kết quả, in), **`js/98-v8.js`** (móc vào trang cũ, nạp CUỐI sau 95-modern: bọc `roleTabs`, `vParent`, `ptabsHTML`, `fromJSON`,
`validateLessonJSON`, `applyExt`, `vStudentHome`, `chapterHTML`, `exitPreview`, `assignedHTML`, `needsGrading`, `gradeCard`, `vGrading`, `gbCols`, `draft*`;
đăng ký trang `quiz`, `qzprint` vào `V3_VIEWS`), **`data/seed-v8.js`** (`window.SEED_V8`), CSS mục **14** cuối `css/app.css`. Sửa nhỏ: store (local + supabase),
`js/95-modern.js` (nuốt lỗi "Transition was skipped" của View Transition khi bấm nhanh — trước đây là `pageerror`). Thứ tự nạp: `data/seed-v8.js` sau
`data/placement.js`; `53-author` sau `52-studio`; `68-quiz` sau `67-draft`; `98-v8` sau `95-modern`.

### A. Bài tự soạn (collection `lessons`, doc có `owner`)
- Trường thêm vào Lesson JSON v1.2: `owner` (id người tạo), `ownerName`, `classIds` (lớp được thấy; `[]` = toàn trung tâm — chỉ admin/HT),
  `status` `"draft"|"published"`, `clonedFrom` (id bài gốc khi nhân bản), `createdAt/updatedAt`, `tex:true`. Id: `x-gv-<slug>-<uid>`.
  Gắn chương (không bắt buộc): `books.kntt {ch, chTitle, lessonTitle, ord:99, lessons:[số bài]}`; bài tự soạn KHÔNG gắn chương được phép thiếu `books`
  (bọc `validateLessonJSON` bỏ đúng lỗi đó khi có `owner`).
- Kho bài: `fromJSON` thêm `L.gv {owner, ownerName, classIds, status}` + `L.gvPlace {ch, lessons}` và **bỏ `L.books`** để `treeOf` không trộn bài tự soạn vào phần
  của bài SGK; `applyExt` loại bài nháp khỏi `LESSONS`. Học sinh: trang chủ "Bài của thầy cô" (`#gvlessons`) + trong cây chương khối `.gvgrp` nhãn
  "Thầy cô soạn". Tiến độ (`progress.done`), mức thành thạo (`progress.mastery[id]`), sao, huy hiệu: như bài thường.
- Trình soạn (tab `studio` — giáo viên, hiệu trưởng, admin; admin còn nút "Xưởng JSON" mở `vStudio()` cũ cho nhập gói/môn mới): biểu mẫu cho bước
  `say` (giảng + ví dụ + mẹo), `quiz` (nhiều câu, 2–6 phương án, nút tròn chọn đáp án đúng, giải thích, mức nb/th/vd/vdc, thêm/xoá/sắp xếp câu),
  `truefalse` (4 ý Đúng/Sai + giải thích), `numeric` (đáp số — nhiều đáp số cách `|`, sai số, đơn vị, gợi ý), `essay` (đề, gợi ý, lời giải mẫu, checklist),
  `link`; các loại khác (`choice`, `order`, `python`, `excel`…) hiện khối JSON thô của bước — sửa được, không mất dữ liệu. Thêm/xoá/▲▼ bước, câu chốt cuối bài.
  Ô có `$…$` hiện "Xem trước công thức" (texInline + KaTeX). "Sửa JSON (nâng cao)" chuyển cả bài sang JSON và ngược lại.
  Lỗi: `validateLessonJSON` + luật lớp → `auErrMap` gắn từng lỗi vào ô (`aria-invalid`, `aria-describedby`, `.ferr.show role=alert`) + hộp tổng hợp `#au-errs`.
  "Xem trước" dùng `startPreview` (chạy như học sinh, không lưu) → "Về Xưởng" trả lại đúng trình soạn.
- Kho bài gốc: lọc môn/lớp/chương/tên → "Xem trước", **"Nhân bản để sửa"** (bản riêng, id mới, `clonedFrom`, nháp, giao lớp mình). Xoá: xác nhận ngay trong trang.

### B. Đề kiểm tra / bài ôn tập (collection `quizzes` + `quizKeys`)
| collection | id | nội dung | ghi | đọc |
|---|---|---|---|---|
| `quizzes` | `qz-<uid>` | `{kind:"test"\|"review", title, owner, ownerName, classIds, grade, subj:"toan"\|"tin", status, minutes, maxAttempts, openAt, closeAt (ms), shuffle, showAnswers:"ngay"\|"sau"\|"khong", thangDiem:10, questions:[{id,type:"mcq"\|"tf"\|"short"\|"essay",text,opts?,items?:[{s}],unit?,points,lv,ch?,src?,fig?}]}` — **không có đáp án** | GV chủ đề (chỉ lớp mình dạy); admin, HT | admin, HT, GV chủ đề; HS/PH: đề đã phát hành giao cho lớp mình/lớp của con (trước `openAt` LocalStore bỏ `questions`, chỉ còn `qCount`) |
| `quizKeys` | cùng id đề | `{quizId, owner, classIds, answers:[{a?, items?:[{a,why}], answers?, tol?, why?, solution?, checklist?}]}` | như trên | admin, HT, GV chủ đề; HS: bài ôn tập đã mở · bài kiểm tra `ngay` khi đã dùng hết lượt (hoặc đề đóng) · `sau` khi đề đóng · `khong` không bao giờ |
| `submissions` | `quiz__<hs>__<đề>__<lần>` | `{kind:"quiz", uid, classIds, quizId, quizTitle, quizKind, subj, grade, owner, attempt, startedAt, at, answers, perQ:[{pts,max,ok}\|{max,essay}], auto, autoMax, essay:[{idx,qid,max,text,problem}], essayMax, max, score10\|null, status:"pending"\|"done", late?}` | **chỉ `STORE.quiz.submit`** (HS không ghi trực tiếp) | như bài nộp cũ (HS đó, PH, GV lớp, HT) |
| `grades` | cùng id bài nộp | điểm tự luận — luồng chấm sẵn có (`gradeCard` / `gr-save` / `grSave`) | GV của học sinh | như cũ |
- **STORE API mới** (cả hai adapter): `STORE.quiz.submit(quizId, {answers, startedAt}) → {id, doc, key|null}` — kiểm hạn (`openAt`/`closeAt`, ân hạn 2 phút + thời gian
  làm bài), số lần (`max-attempts`), **chấm bằng đáp án phía kho** (TN: đúng = đủ điểm; Đ/S: thang Bộ 0/0,1/0,25/0,5/1 × điểm câu; trả lời ngắn: số nguyên, `0,75`, `3/4`,
  sai số `tol`; tự luận: chờ chấm). `STORE.quiz.remove(quizId, {withSubs})` — có bài nộp mà không `withSubs` → `has-submissions`. Lỗi: `not-found|not-open|closed|max-attempts|has-submissions|permission-denied`.
- Điểm: `score10 = (auto + tự luận đã chấm) / tổng điểm câu × 10` (`qzScore10`); tổng điểm câu tuỳ ý, luôn quy về thang 10 (nút "Chia đều 10 điểm").
- **Sổ điểm**: mỗi bài kiểm tra (`kind:"test"`) giao cho lớp + đúng môn = một cột tự động `qz-<id>` (hệ số 1, điểm cao nhất đã chấm; bài còn tự luận chưa chấm chưa tính).
  Bài ôn tập không vào sổ điểm; giáo viên thấy số lần ôn + % đúng ở trang kết quả. Phiếu báo kết quả dùng `gbCols` nên có luôn cột này.
- Học sinh: "Bài được giao" trên trang chủ có thêm đề (trạng thái Chưa mở / Đang mở · hạn / Hết hạn / Đã làm · điểm); trang `quiz`: bài kiểm tra tính giờ
  (`min = min(minutes, đến closeAt)`), hết giờ tự nộp, xác nhận nộp trong trang, lưu bài dở (`progress.draft` kind `"qz"` — bọc `draftActive/Build/Restore/Submit/Resume`);
  bài ôn tập: từng câu, kiểm tra + giải thích ngay, làm lại không giới hạn (mỗi lượt vẫn qua `STORE.quiz.submit` để giáo viên thấy đã làm + % đúng).
- Giáo viên/HT/admin (tab `quizzes`): danh sách (lọc lớp/loại/trạng thái), trình soạn đề — **(a)** ngân hàng câu (`bankIndex` của cây chương trình; lọc lớp, chương, bài,
  mức, loại, từ khoá; xem trước; chọn nhiều — câu được chép NGUYÊN BẢN thô từ JSON bài, giữ LaTeX/hình, `src` = id câu gốc), **(b)** tự viết (TN 2–6 phương án, Đ/S 4 ý, trả lời ngắn, tự luận),
  **(c)** sinh theo ma trận (chương + loại + số câu mỗi mức, lấy ngẫu nhiên) → chỉnh tay, đặt điểm, ▲▼, nhân bản, xoá câu. Sửa đề đã có bài nộp: khoá câu hỏi (chỉ sửa
  tiêu đề, hạn, thời gian, số lần, trạng thái) — gợi ý "Nhân bản thành đề mới". Xoá: chưa có bài nộp → xác nhận; có bài nộp → cảnh báo + "Đóng đề" (đặt `closeAt` = bây giờ)
  hoặc "Vẫn xoá…" → xác nhận lần hai → xoá kèm bài nộp + điểm. Kết quả: bảng học sinh (lần, điểm lần cuối/cao nhất, nộp muộn), thống kê tỉ lệ đúng từng câu
  (lần gần nhất của mỗi học sinh; tự luận = điểm TB %), hàng "Chờ chấm" (dùng `gradeCard`), xem bài từng học sinh, CSV UTF-8 BOM (`csvDownload`), in đề / in đáp án
  (trang `qzprint`, lớp CSS in sẵn có `.printdoc/.ppart/.pqs/.pkey`). Phụ huynh: tab "Tuần này của con" có mục "Bài kiểm tra của thầy cô" (điểm, chờ chấm, nhận xét).

### C. Quyền ở tầng kho
- LocalStore (`js/store/local.js`): `lessonVisible`, `quizVisible`, `keyVisible` trong `canRead`; `v8Write` chạy TRƯỚC luật cũ, áp cả với admin:
  bài gốc (`seed:true`) chỉ đọc — admin chỉ bật/tắt `enabled`, không ai xoá; bài tự soạn: admin/HT mọi bài, GV chỉ bài `owner` = mình và `classIds` ⊆ lớp mình (không rỗng);
  đề/đáp án tương tự; đề đã có bài nộp: không đổi `questions`/`kind`/`owner`, không ghi `quizKeys`, không xoá (chỉ `STORE.quiz.remove`); `submissions` kind quiz chỉ qua
  `STORE.quiz.submit`. `delete()` gọi `canWrite(…, del=true)`.
- Supabase (`supabase/schema.sql` mục v8, idempotent): hàm `v8_classes_mine`, `v8_lesson_visible`, `v8_quiz_visible`, `v8_key_visible`; policy `docs_public_select`
  (bài không có owner), `docs_authored_select/write`, `docs_quizzes_select/write`, `docs_quizkeys_select`, `docs_subs_write` (HS không ghi bài nộp kind quiz);
  trigger `docs_v8_guard` (bài gốc chỉ đọc trừ `enabled`; đề có bài nộp bị khoá; `service_role` bỏ qua); RPC `quiz_submit` (security definer, chấm phía máy chủ),
  `quiz_remove`, hàm `qz_num`. `js/store/supabase.js`: thêm `quizzes`, `quizKeys` vào `DOC_COLS` + `STORE.quiz` gọi RPC. `tools/seed-supabase.mjs` đẩy thêm `data/seed-v8.js`
  (owner mã → uuid, đề tách quizzes/quizKeys). **Chưa chạy trên Supabase thật**; SQL đã chạy trên PostgreSQL 16 cục bộ với giả lập `auth`
  (`tests/sql/00-auth-stub.sql` + `tests/sql/20-v8-check.sql`, 35 kiểm tra RLS/RPC/trigger — `python3 tests/sql_v8.py`).
- Migration LocalStore: cờ `META.v8` (một lần, chỉ thêm doc còn thiếu, `SEED_V` giữ 3). Bài Xưởng cũ không có `owner` giữ nguyên, coi là bài trung tâm (chỉ admin sửa như trước).
  Seed demo: bài "Lũy thừa với số mũ tự nhiên — luyện thêm" (gv01, L6A, đã phát hành, gắn chương 1 bài 6), "Kiểm tra 15 phút — Lũy thừa và thứ tự thực hiện phép tính"
  (6 câu: 3 TN + 1 Đ/S + 1 trả lời ngắn + 1 tự luận = 10 điểm, 2 lần, đáp án hiện "ngay"), "Ôn tập: Tính chia hết và số nguyên tố" (4 câu); mở từ hôm qua, đóng sau 30 ngày.

### Hạn chế đã biết
- LocalStore chạy hoàn toàn trong trình duyệt: "học sinh không đọc được đáp án" chỉ đúng với giao diện + `STORE.db` (đáp án ở `quizKeys`, bị `canRead` chặn);
  người rành kỹ thuật vẫn đọc được `localStorage["tt.db.quizKeys"]` trên máy đó. Bảo mật thật cần chế độ Supabase (RLS + RPC chấm phía máy chủ).
- Supabase: RLS không bỏ được từng trường → học sinh đọc được NỘI DUNG câu hỏi (không có đáp án) của đề đã phát hành trước giờ mở (LocalStore thì ẩn).
  `startedAt` do trình duyệt gửi (máy chủ chỉ chặn nộp quá `closeAt` + thời gian làm + 2 phút); chưa có RPC "bắt đầu làm bài" ghi giờ phía máy chủ.
- Câu từ ngân hàng là BẢN CHÉP: sửa bài gốc sau đó không cập nhật đề. Thống kê câu tính trên lần làm gần nhất của mỗi học sinh. Bài ôn tập mỗi lượt là một doc bài nộp.
- Bài tự soạn chỉ có Toán/Tin (gắn khung chương trình); môn kỹ năng khác vẫn soạn bằng Xưởng JSON của admin.

Kiểm thử v8 (thư mục `tests/` viết lại — bộ cũ đã mất): `tests/common.py` (http.server cục bộ, chặn CDN — KaTeX giả, font/Skulpt rỗng, gom lỗi console, đăng nhập theo mã,
`LEARN_JS` đi hết một bài), `tests/walk_author.py` (luồng v8 đầy đủ, ảnh `tests/out/author/`), `tests/smoke_all.py` (mọi bài trong kho, 4 trang song song),
`tests/walk_basic.py` (mỗi vai trò mở mọi tab, 1280px + 360px), `tests/sql_v8.py` (SQL v8 trên PostgreSQL cục bộ, tự bỏ qua nếu máy không có PostgreSQL);
`bash tests/run_all.sh [bộ…]` chạy tất cả + bảng tổng hợp (`tests/out/run_all/summary.txt`).

## v9 — dữ liệu dùng chung trên Cloudflare D1 + Pages Functions (chế độ `cloud`)
Quyết định chủ dự án: Cloudflare D1 (gói miễn phí) + Pages Functions; nội dung bài học gốc ở `data/*.js` (không vào D1); bảo mật tài khoản mức tối thiểu.
Hướng dẫn triển khai cho người không rành kỹ thuật: `docs/DEPLOY-CLOUDFLARE.md`. Supabase (`supabase/*`) giữ làm dự phòng — nếu dùng thì dự án `thiennhanedu-dev`.

### Thành phần
```
js/store/rules.js          StoreRules — bảng quyền (canRead/canWrite/stripDoc/keyVisible…), chấm đề (qzGrade, quizSubmit), splitQuiz, mkUser/validUser,
                           compactProgress (lưu gọn tiến độ), buildArchive/archiveDocs (lưu trữ năm học). DÙNG CHUNG trình duyệt + máy chủ (script thường, gán globalThis).
js/store/local.js          LocalStore: luật lấy từ StoreRules (không còn bản sao); bài gốc không lưu localStorage; STORE.archive
js/store/cloud.js          CloudStore: giao diện STORE giống hệt LocalStore (auth/db/admin/quiz/archive + setup)
js/store/index.js          chọn adapter: ?backend= → CFG.BACKEND → tự dò (HEAD trang: tiêu đề X-TT-Backend từ _headers → GET /api/config)
js/97-cloud.js             móc giao diện: khung "Khởi tạo dữ liệu" (DB trống), Cài đặt → "Lưu trữ năm học", trạng thái "Chưa có mạng"
functions/api/[[path]].js  máy chủ (Pages Functions, ES module, không npm) — import "../../js/store/rules.js"
migrations/0001_init.sql   bảng docs + sessions + meta
_headers                   Cloudflare Pages: X-TT-Backend: cloud (host khác bỏ qua → trang ở chế độ local, không có request 404)
wrangler.toml              binding DB (database_id giữ chỗ)
tools/dev-server.mjs       chạy cục bộ: file tĩnh + nạp CHÍNH functions/api/[[path]].js, env.DB = shim D1 trên node:sqlite; /__dev/stats đếm đọc/ghi
```
Chạy thử cục bộ: `node tools/dev-server.mjs --port 8788 --db tests/out/dev.sqlite` rồi mở http://127.0.0.1:8788/ (trang tự vào chế độ cloud, DB trống → khung Khởi tạo).

### Lược đồ D1
`docs(collection, id, owner, class_id, data JSON|NULL, updated_at)` khoá (collection,id) `WITHOUT ROWID`; chỉ mục `(owner,collection)`, `(class_id,collection)`, `(updated_at)`.
`owner`/`class_id` do máy chủ tự suy (uid → id với progress/askLog/noticeReads/users → owner → tid → by; classId → classIds[0] → lớp đầu của học sinh).
`data = NULL` = bia mộ (để `sync` báo xoá); bia mộ cũ bị xoá khi dọn năm học. `sessions(token = SHA-256(token), uid, expires_at)` 30 ngày.
`meta`: `rev` (đổi users/classes → máy chủ nạp lại bộ đệm danh bạ), `epoch` (đổi vai trò/lớp/khoá, dọn/khôi phục năm học → trình duyệt tải lại toàn bộ).

### API (`/api/…`, JSON, lỗi `{error:{code,message}}` tiếng Việt)
`GET config` · `POST login|logout|password` · `GET sync?since=&epoch=&refresh=` · `GET doc/<col>/<id>` · `GET list/<col>?owner=&class_id=&since=` ·
`POST write {ops:[{op:set|merge|delete,col,id,data}]}` (≤ 200 thao tác, 1 lượt D1 batch, kết quả từng thao tác) · `POST quiz/submit|quiz/remove` ·
`POST admin/users {action:create|update|resetPassword|setLocked|delete|importCSV}` · `POST admin/seed` (chỉ khi chưa có người dùng) ·
`POST admin/archive {action:export|purge|restore}`. Giới hạn: body 1 MB (8 MB cho seed/khôi phục), 1 doc ≤ 512 KB, id ≤ 200 ký tự, không có `/`.
CORS: chỉ cùng nguồn (Origin khác → 403, không trả Access-Control-Allow-*). Mọi request trừ login/config/seed cần `Authorization: Bearer <token>`.
Lớp truy cập DB chỉ dùng `prepare().bind().all()/first()/run()` + `batch()` → chạy trên D1 thật và shim node:sqlite.
Danh bạ (users + classes) đệm trong isolate; mỗi request kiểm `meta.rev` (gộp chung lượt đọc phiên trong 1 batch).

### CloudStore (trình duyệt)
- Đệm dữ liệu người dùng được thấy trong bộ nhớ + IndexedDB (`tt-cloud`), con trỏ `since` → mở lại trang = HEAD trang + `GET config` + `GET sync?since` (2 request API).
- `sync` thăm dò mỗi 120 s khi tab hiển thị (dừng khi ẩn; hiện lại sau > 15 s thì đồng bộ ngay); độ chồng 15 s để không lỡ lượt ghi đang commit.
  Đề tới giờ mở/đóng: client gửi `refresh=qid` để máy chủ trả lại đề/đáp án (luật theo thời gian không làm doc đổi).
- Ghi lạc quan + hàng đợi gộp: cùng doc trong 1,5 s (tối đa 6 s) gộp thành 1 thao tác; cả hàng đợi gửi 1 `POST write`. Lời hứa `set/update/delete`
  xong ngay (như LocalStore — app cũ nối chuỗi ghi theo lời hứa); máy chủ từ chối → lấy lại bản máy chủ + `STORE.onError` (trạng thái "Chỉ xem"/"Chưa lưu được").
  Bản sync cũ hơn lượt ghi vừa được xác nhận của chính máy này bị bỏ qua (`ackAt`).
- Hàng đợi lưu `localStorage["tt.cloud.queue"]`: rớt mạng/đóng tab/tải lại không mất; thử lại lùi dần 2→30 s và khi có sự kiện `online`; `pagehide` gửi `keepalive`.
  Tải lại khi mất mạng: `index.js` nhớ lần trước là cloud (`tt.backend.last`) nên vẫn vào CloudStore với dữ liệu đệm.
- Nộp bài kiểm tra cần mạng (máy chủ chấm); mất mạng → báo lỗi, bài làm vẫn trên màn hình (bản nháp v8 vẫn giữ).
- `collection("lessons")` = bài gốc trong bộ nhớ (bật/tắt theo `settings/lessonsOff.ids`) + bài tự soạn từ máy chủ; `resources` = `SEED_RESOURCES` + máy chủ.

### Bảng quyền máy chủ đang kiểm (chính là StoreRules = luật LocalStore v8)
| Vai trò | Đọc | Ghi |
|---|---|---|
| học sinh | doc của mình; tiến độ + tài khoản bạn cùng lớp (xếp hạng); lớp/bài giao/buổi học/meta sổ điểm/thời khoá biểu lớp mình; thông báo gửi mình; đề đã phát hành cho lớp mình (câu hỏi ẩn trước giờ mở); đáp án chỉ khi `keyVisible`; phiếu báo đã duyệt; học phí của mình nếu là người lớn | progress/askLog/noticeReads của mình; submissions có `uid` = mình và id chứa `__<mình>__` (trừ bài nộp đề — chỉ qua `quiz/submit`) |
| phụ huynh | như học sinh, cho các con | progress/askLog của con; noticeReads của mình |
| giáo viên | học sinh/phụ huynh lớp mình và dữ liệu học tập của họ; đề/đáp án của mình | lớp mình (classes, assignments, sessions, attendance, gradebook khi chưa khoá, comments, grades, reports chưa duyệt, notices lớp/HS mình); settings/exams; bài/đề của mình giao cho lớp mình |
| hiệu trưởng | toàn trung tâm | plan, notices, nhận xét giáo viên, settings/exams, vận hành (admissions, fees, timetable, reports, opslog); bài/đề; tạo HS/PH + sửa classIds/childIds |
| admin | tất cả | tất cả (bài gốc chỉ bật/tắt); người dùng; archives; khởi tạo; xuất/dọn/khôi phục năm học |

Mật khẩu: SHA-256(muối ngẫu nhiên 16 byte + ":" + mật khẩu) phía máy chủ, không bao giờ trả về trình duyệt (`stripDoc` bỏ `pw`/`password`).

### Hạn chế bảo mật CÒN LẠI (chưa siết — có chủ đích, theo quyết định "bảo mật chưa ưu tiên")
- Băm SHA-256 một vòng (không PBKDF2/bcrypt — giới hạn CPU của Workers miễn phí); mật khẩu ≥ 4 ký tự; **không giới hạn số lần đăng nhập sai**.
- Token phiên lưu trong `localStorage` (lộ nếu trang bị XSS); hạn 30 ngày, không gia hạn trượt; tự đổi mật khẩu không huỷ phiên khác (admin đặt lại/khoá thì có huỷ).
- `POST admin/seed` mở cho bất kỳ ai khi DB còn trống → phải khởi tạo ngay sau khi deploy.
- Bia mộ (doc đã xoá) gửi cho mọi người đã đăng nhập khi sync (lộ `collection/id` của doc đã xoá, không lộ nội dung).
- Không kiểm lược đồ từng trường của `data` (chỉ kiểu đối tượng + kích thước): người có quyền ghi một doc ghi được trường tuỳ ý trong doc đó
  (ví dụ học sinh tự sửa `progress` của mình — tự cộng sao/mức thành thạo). Chỉ bài nộp đề được chấm phía máy chủ.
- `startedAt` khi nộp đề do trình duyệt gửi (giống bản Supabase). Không chống CSRF ngoài kiểm Origin + token ở tiêu đề.
- Thư mục gốc được phục vụ tĩnh trên Pages (build output `/`): mã nguồn `functions/`, `tests/`, `docs/` xem được công khai (không chứa bí mật).

### Lưu gọn tiến độ (áp ở `saveProg` trong js/65-progress.js — mọi kho)
`StoreRules.compactProgress`: `mastery[*].wrong` = chỉ số câu sai lần gần nhất (`"s<bước>.<câu>"` | `"s<bước>"`, ≤ 6; giáo viên xem qua `wrongText(L,w)` ở
`js/62-program.js`, dữ liệu cũ dạng văn bản cắt còn 60 ký tự); `log` cũ hơn 45 ngày gộp thành 1 mục/loại `{t,s:tổng sao,k,n,agg:1}` (tổng sao, huy hiệu "wc",
thử thách tuần giữ nguyên; chuỗi ngày liên tiếp > 45 ngày chỉ còn tính từ `done`); `tests[*].attempts[*].items` chỉ giữ câu sai (+ `nOk`).
Giữ nguyên `done`, `quiz{best,total,n}`, `mastery{best,level,at,pAt,last}` → mức thành thạo, lưới giáo viên, phiếu báo không đổi. LocalStore migration một lần (`META.v9`).

### LocalStore: bài gốc không còn trong localStorage
`SEED_V = 4`: `tt.db.lessons` chỉ giữ bài Xưởng/tự soạn (không cờ `seed`); bài gốc nạp từ `data/*.js` vào bộ nhớ mỗi lần mở; cờ tắt bài gốc ở `tt.db.lessonsOff`.
Kho cũ: lần mở đầu tiên đọc cờ `enabled:false` từ bản cũ rồi ghi lại → `tt.db.lessons` từ ~3,8 MB còn vài KB (kiểm trong `tests/walk_cloud.py`, phần local).

### Lưu trữ cuối năm (`STORE.archive.build/purge/restore`, Cài đặt của admin, chạy cả local lẫn cloud)
File JSON `{format:"trung-tam-archive", v, year, before, collections:{col:{id:{d,u}}}}` gồm mọi doc CHI TIẾT (`submissions, grades, attendance, sessions, comments,
notices, noticeReads, askLog, fees, admissions`) có `updated_at` < mốc + bản sao `users, classes, progress, gradebook, reports, quizzes` để đọc lại.
Dọn: xoá các doc chi tiết đó (+ bia mộ cũ), bỏ câu sai/nhật ký cũ trong progress, ghi `archives/<năm>` = tóm tắt theo học sinh (chuyên cần, số bài/điểm TB đề,
sổ điểm, số phần đã học); giữ users (có `history` lớp), classes, gradebook, reports. Xác nhận: gõ `XOA`. "Nhập lại từ file": xem tóm tắt + bảng theo học sinh,
"Khôi phục vào kho" (không ghi đè doc đang có). Local không có `updated_at` → lấy mốc trong doc (`updatedAt|at|taughtAt|createdAt|date|period`).

### Số đo (máy chủ chạy thật trên shim D1 — `tests/walk_cloud.py`, in cuối log; `tests/out/walk_cloud.metrics.json`)
| Đo | Kết quả |
|---|---|
| Buổi học mẫu (sau đăng nhập): 3 phần bài + 1 bài kiểm tra | 3 request API (1 write, 1 quiz/submit, 1 sync thăm dò); **2 lượt ghi doc** ≈ 8 hàng ghi D1 (×4 vì 3 chỉ mục); 50 hàng đọc |
| Mở lại / tải lại trang khi đã đăng nhập | 2 request API (config + sync since) |
| 200 phần bài (1 học sinh) | 29 lượt ghi doc trong 51 request (nhờ gộp ghi) |
| 40 bài kiểm tra | 40 lượt ghi doc (1/bài) |
| Dung lượng 1 học sinh × (200 phần bài + 40 bài kiểm tra) | tiến độ 63,7 KB (46,9 KB sau khi gộp nhật ký > 45 ngày) + bài nộp 26,9 KB = 84,2 KB dữ liệu; ≈ **93 KB/học sinh/năm** kể cả ước lượng chỉ mục |

Ước số học sinh tối đa (gói miễn phí): lưu trữ 5 GB / ~0,1 MB ≈ 50.000 học sinh-năm; ghi 100.000 hàng/ngày / (~16 hàng/học sinh/ngày: buổi học 8 + giáo viên
điểm danh/chấm ~8) ≈ 6.000 học sinh học mỗi ngày. **Giới hạn chặt nhất là 100.000 request Functions/ngày**: thăm dò 120 s ≈ 30 request/giờ mở tab
→ ~3.000 học sinh-giờ/ngày (tăng `CFG.CLOUD_POLL_MS` để nới). Số hàng đọc của shim = hàng trả về (D1 tính hàng quét — có thể cao hơn).

### Kiểm thử v9
`tests/api_test.py` (API trên shim D1: đăng nhập, quyền từng vai trò, batch, sync since + bia mộ + epoch, nộp đề chấm phía máy chủ, quản trị người dùng,
xuất/dọn/nhập lại năm học, body quá lớn, JSON hỏng, CORS) · `tests/walk_cloud.py` (Playwright 2 context "máy A/máy B", soạn đề → làm → sổ điểm, rớt mạng →
tải lại → có mạng lại, tải lại giữ phiên, đếm request/lượt ghi, đo dung lượng; phần local: migration bài gốc + lưu gọn + lưu trữ năm học) · `tests/cloudlib.py`.
Cả hai đã vào `tests/run_all.sh`. **Chưa chạy trên Cloudflare D1/Pages thật** (không có mạng/wrangler). Khác biệt có thể có: cách D1 tính "rows read/written"
(shim đếm hàng trả về/hàng đổi; ước tính D1 = lượt ghi doc × 4 vì 3 chỉ mục), giới hạn câu lệnh/batch của D1, việc Pages đóng gói `import` ra ngoài `functions/`,
tiêu đề `_headers` khi có Functions.
