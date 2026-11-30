# Kiến trúc "Trung tâm" — giai đoạn 1

Mục tiêu: cùng một mã nguồn chạy được ở 3 nơi, **tất cả miễn phí**:
1. Mở trực tiếp `index.html` (file://) hoặc đăng làm artifact — chế độ **demo/local** (không cần backend).
2. Hosting tĩnh miễn phí (Cloudflare Pages / GitHub Pages / Netlify) + **Supabase** gói miễn phí — chế độ **supabase**.
3. (sau) PWA.

Thư mục: `/home/claude/trung-tam/`
```
index.html            shell: <link css>, các <script> theo thứ tự, KHÔNG fetch JSON (để chạy được từ file://)
css/app.css
js/00-config.js       window.CFG = {CENTER_NAME, BACKEND:"local"|"supabase", SUPABASE_URL, SUPABASE_ANON_KEY, AUTH_DOMAIN, AI:"off"}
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
